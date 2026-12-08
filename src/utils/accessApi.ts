export type AccessRole = 'demo' | 'pro';

export interface AccessStatusResponse {
  authenticated: boolean;
  role: AccessRole | null;
  needsPasswordSetup: boolean;
  hasPersistentPassword: boolean;
  etsyShopUrl: string | null;
}

export interface SessionAuthResponse {
  token: string;
  role: AccessRole;
}

// Keep session token strictly in JS memory (never written to localStorage/sessionStorage)
let inMemoryAccessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return headers;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `request_failed_${res.status}`);
  }
  return data;
}

export async function fetchAccessStatus(): Promise<AccessStatusResponse> {
  const res = await fetch('/api/access/status', {
    method: 'GET',
    headers: authHeaders(),
  });
  return parseJson<AccessStatusResponse>(res);
}

export async function setupSingleAccessPassword(
  password: string
): Promise<SessionAuthResponse> {
  const res = await fetch('/api/access/setup-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<SessionAuthResponse>(res);
  setAccessToken(data.token);
  return data;
}

export async function startFreeDemoSession(): Promise<SessionAuthResponse> {
  const res = await fetch('/api/access/demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await parseJson<SessionAuthResponse>(res);
  setAccessToken(data.token);
  return data;
}

export async function verifySingleAccessPassword(
  password: string
): Promise<SessionAuthResponse> {
  const res = await fetch('/api/access/verify-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<SessionAuthResponse>(res);
  setAccessToken(data.token);
  return data;
}

export async function verifyExportEntitlement(): Promise<boolean> {
  try {
    const res = await fetch('/api/access/verify-export', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { allowed?: boolean };
    return Boolean(data.allowed);
  } catch {
    return false;
  }
}
