import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type AccessRole = 'demo' | 'pro';

interface SessionPayload {
  role: AccessRole;
  iat: number;
  exp: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory session signing secret (never hardcoded, never written to disk)
const RUNTIME_SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

// First-run fallback password hash (overridden whenever process.env.ACCESS_PASSWORD is set)
let claimedPasswordHash: { salt: string; hash: string } | null = null;

// Sliding-window rate limiter against password brute-forcing
const rateLimits = new Map<string, RateLimitEntry>();
const RATE_WINDOW_MS = 60_000;
const MAX_ATTEMPTS_PER_WINDOW = 20;

function checkRateLimit(bucketKey: string): boolean {
  const now = Date.now();
  if (rateLimits.size > 5000) {
    for (const [k, v] of rateLimits.entries()) {
      if (now > v.resetAt) rateLimits.delete(k);
    }
  }
  const entry = rateLimits.get(bucketKey);
  if (!entry || now > entry.resetAt) {
    rateLimits.set(bucketKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS_PER_WINDOW) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasswordScrypt(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(
  password: string,
  record: { salt: string; hash: string }
): boolean {
  const candidate = crypto.scryptSync(password, record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function getEnvAccessPassword(): string {
  return (process.env.ACCESS_PASSWORD || '').trim();
}

function getSafeEtsyShopUrl(): string | null {
  const raw = (process.env.ETSY_SHOP_URL || '').trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

function signSessionToken(role: AccessRole): string {
  const now = Date.now();
  const ttlMs = role === 'demo' ? 6 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  const payload: SessionPayload = {
    role,
    iat: now,
    exp: now + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!constantTimeEquals(providedSig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (
      !decoded ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Date.now() ||
      (decoded.role !== 'demo' && decoded.role !== 'pro')
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return null;
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Public access status (never exposes passwords or secrets)
  app.get('/api/access/status', (req: Request, res: Response) => {
    const session = verifySessionToken(extractBearerToken(req));
    const hasPersistentPassword = Boolean(getEnvAccessPassword());
    const needsPasswordSetup = !hasPersistentPassword && !claimedPasswordHash;

    res.json({
      authenticated: Boolean(session),
      role: session?.role || null,
      needsPasswordSetup,
      hasPersistentPassword,
      etsyShopUrl: getSafeEtsyShopUrl(),
    });
  });

  // One-time first-run setup when ACCESS_PASSWORD env is not configured yet
  app.post('/api/access/setup-password', (req: Request, res: Response) => {
    if (getEnvAccessPassword() || claimedPasswordHash) {
      res.status(409).json({ error: 'already_configured' });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'weak_password' });
      return;
    }

    claimedPasswordHash = hashPasswordScrypt(password);
    const token = signSessionToken('pro');
    res.json({
      token,
      role: 'pro',
    });
  });

  // Start free demo session
  app.post('/api/access/demo', (_req: Request, res: Response) => {
    const token = signSessionToken('demo');
    res.json({
      token,
      role: 'demo',
    });
  });

  // Verify the single access password on the server
  app.post('/api/access/verify-password', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`verify:${ip}`)) {
      res.status(429).json({ error: 'rate_limited' });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'password_required' });
      return;
    }

    const envPassword = getEnvAccessPassword();
    let valid = false;
    if (envPassword) {
      valid = constantTimeEquals(password, envPassword);
    } else if (claimedPasswordHash) {
      valid = verifyPasswordScrypt(password, claimedPasswordHash);
    } else {
      res.status(409).json({ error: 'setup_required' });
      return;
    }

    if (!valid) {
      res.status(403).json({ error: 'invalid_password' });
      return;
    }

    const token = signSessionToken('pro');
    res.json({
      token,
      role: 'pro',
    });
  });

  // Server-side entitlement verification before HD exports
  app.post('/api/access/verify-export', (req: Request, res: Response) => {
    const session = verifySessionToken(extractBearerToken(req));
    if (!session || session.role !== 'pro') {
      res.status(403).json({ allowed: false, error: 'pro_required' });
      return;
    }
    res.json({ allowed: true, role: session.role });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MimoStickers server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
