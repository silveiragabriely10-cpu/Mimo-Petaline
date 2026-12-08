import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { buildIconSvgString } from '../data/editableIcons';
import { SHEET_PRESETS } from '../data/presets';
import {
  ArrangePresetId,
  CutShape,
  ProcessedStickerVisual,
  SheetBackground,
  StickerItem,
  StickerSheet,
} from '../types/sticker';

// Caches to keep interactive canvas editing snappy
const rawImageCache = new Map<string, Promise<HTMLImageElement>>();
const cutoutCanvasCache = new Map<string, HTMLCanvasElement>();
const visualCache = new Map<string, ProcessedStickerVisual>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = rawImageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      rawImageCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  rawImageCache.set(src, promise);
  return promise;
}

/**
 * Flood-fill background remover from the 4 edges of the image.
 * Removes connected outer light/uniform background pixels while preserving
 * internal white details (such as cream, bunny fur, highlights).
 */
function getEdgeRemovedCanvas(
  img: HTMLImageElement,
  srcKey: string,
  tolerance: number,
  maxDim = 768
): HTMLCanvasElement {
  const cacheKey = `${srcKey}::tol=${Math.round(tolerance)}::max=${maxDim}`;
  const cached = cutoutCanvasCache.get(cacheKey);
  if (cached) return cached;

  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || img.width || 256) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height || 256) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Sample average corner color (usually pure white #FFFFFF on illustrations)
  const sampleCoords = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1],
  ];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let opaqueCorners = 0;
  for (const [cx, cy] of sampleCoords) {
    const idx = (cy * w + cx) * 4;
    if (data[idx + 3] > 20) {
      rSum += data[idx];
      gSum += data[idx + 1];
      bSum += data[idx + 2];
      opaqueCorners++;
    }
  }

  // If image already has transparent corners, return as-is!
  if (opaqueCorners === 0) {
    cutoutCanvasCache.set(cacheKey, canvas);
    return canvas;
  }

  const bgR = rSum / opaqueCorners;
  const bgG = gSum / opaqueCorners;
  const bgB = bSum / opaqueCorners;

  const threshold = Math.max(8, tolerance * 2.4);
  const softThreshold = threshold + 28;
  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);

  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const colorDist = (idx: number) => {
    const dr = data[idx] - bgR;
    const dg = data[idx + 1] - bgG;
    const db = data[idx + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const tryEnqueue = (x: number, y: number) => {
    const p = y * w + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (data[idx + 3] < 20 || colorDist(idx) <= threshold) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryEnqueue(0, y);
    tryEnqueue(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x < w - 1) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y < h - 1) tryEnqueue(x, y + 1);
  }

  // Clear background and gently feather 1px fringe adjacent to background
  for (let i = 0; i < w * h; i++) {
    if (isBg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (!isBg[p]) {
        const hasBgNeighbor =
          isBg[p - 1] || isBg[p + 1] || isBg[p - w] || isBg[p + w];
        if (hasBgNeighbor) {
          const idx = p * 4;
          const dist = colorDist(idx);
          if (dist < softThreshold) {
            const factor = Math.max(0, Math.min(1, (dist - threshold * 0.5) / (softThreshold - threshold * 0.5)));
            data[idx + 3] = Math.round(data[idx + 3] * factor);
          }
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Tightly crop transparent margins so die-cut borders wrap nicely
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 25) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX > minX && maxY > minY) {
    const pad = 4;
    const cx = Math.max(0, minX - pad);
    const cy = Math.max(0, minY - pad);
    const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
    const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);
    const cropped = document.createElement('canvas');
    cropped.width = cw;
    cropped.height = ch;
    cropped.getContext('2d')!.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
    cutoutCanvasCache.set(cacheKey, cropped);
    return cropped;
  }

  cutoutCanvasCache.set(cacheKey, canvas);
  return canvas;
}

/**
 * Draw geometric die-cut shape onto a 2D context centered at (cx, cy) with radii (rx, ry)
 */
export function traceGeometricShape(
  ctx: CanvasRenderingContext2D,
  shape: CutShape,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): void {
  ctx.beginPath();
  if (shape === 'circle') {
    const r = Math.max(rx, ry);
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }
  if (shape === 'rounded-rect') {
    const x = cx - rx;
    const y = cy - ry;
    const w = rx * 2;
    const h = ry * 2;
    const r = Math.min(w, h) * 0.22;
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
    return;
  }
  if (shape === 'heart') {
    const s = Math.max(rx, ry) * 1.15;
    ctx.moveTo(cx, cy + s * 0.82);
    ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.2, cx - s * 1.05, cy - s * 0.85, cx, cy - s * 0.28);
    ctx.bezierCurveTo(cx + s * 1.05, cy - s * 0.85, cx + s * 1.15, cy + s * 0.2, cx, cy + s * 0.82);
    ctx.closePath();
    return;
  }
  if (shape === 'cloud') {
    const bumps = 10;
    const baseRx = rx * 0.94;
    const baseRy = ry * 0.9;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < bumps; i++) {
      const a = (i / bumps) * Math.PI * 2;
      pts.push({
        x: cx + Math.cos(a) * baseRx,
        y: cy + Math.sin(a) * baseRy,
      });
    }
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < bumps; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % bumps];
      const midA = ((i + 0.5) / bumps) * Math.PI * 2;
      const ctrlX = cx + Math.cos(midA) * baseRx * 1.24;
      const ctrlY = cy + Math.sin(midA) * baseRy * 1.24;
      ctx.quadraticCurveTo(ctrlX, ctrlY, p2.x, p2.y);
    }
    ctx.closePath();
    return;
  }
  if (shape === 'scallop') {
    const lobes = 18;
    const rOuterX = rx * 1.08;
    const rOuterY = ry * 1.08;
    const rInnerX = rx * 0.95;
    const rInnerY = ry * 0.95;
    for (let i = 0; i < lobes; i++) {
      const a1 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a2 = ((i + 1) / lobes) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * rInnerX;
      const y1 = cy + Math.sin(a1) * rInnerY;
      const xc = cx + Math.cos(aMid) * rOuterX;
      const yc = cy + Math.sin(aMid) * rOuterY;
      const x2 = cx + Math.cos(a2) * rInnerX;
      const y2 = cy + Math.sin(a2) * rInnerY;
      if (i === 0) ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(xc, yc, x2, y2);
    }
    ctx.closePath();
    return;
  }
  ctx.rect(cx - rx, cy - ry, rx * 2, ry * 2);
  ctx.closePath();
}

/**
 * Generates an SVG path string for geometric cut shapes
 */
export function buildGeometricSvgPath(
  shape: CutShape,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): string {
  if (shape === 'circle') {
    const r = Math.max(rx, ry);
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  }
  if (shape === 'rounded-rect') {
    const x = cx - rx;
    const y = cy - ry;
    const w = rx * 2;
    const h = ry * 2;
    const r = Math.min(w, h) * 0.22;
    return [
      `M ${x + r} ${y}`,
      `H ${x + w - r}`,
      `Q ${x + w} ${y} ${x + w} ${y + r}`,
      `V ${y + h - r}`,
      `Q ${x + w} ${y + h} ${x + w - r} ${y + h}`,
      `H ${x + r}`,
      `Q ${x} ${y + h} ${x} ${y + h - r}`,
      `V ${y + r}`,
      `Q ${x} ${y} ${x + r} ${y}`,
      'Z',
    ].join(' ');
  }
  if (shape === 'heart') {
    const s = Math.max(rx, ry) * 1.15;
    return `M ${cx} ${cy + s * 0.82} C ${cx - s * 1.15} ${cy + s * 0.2}, ${cx - s * 1.05} ${cy - s * 0.85}, ${cx} ${cy - s * 0.28} C ${cx + s * 1.05} ${cy - s * 0.85}, ${cx + s * 1.15} ${cy + s * 0.2}, ${cx} ${cy + s * 0.82} Z`;
  }
  if (shape === 'cloud') {
    const bumps = 10;
    const baseRx = rx * 0.94;
    const baseRy = ry * 0.9;
    const pts = Array.from({ length: bumps }, (_, i) => {
      const a = (i / bumps) * Math.PI * 2;
      return { x: cx + Math.cos(a) * baseRx, y: cy + Math.sin(a) * baseRy };
    });
    const segs = [`M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`];
    for (let i = 0; i < bumps; i++) {
      const p2 = pts[(i + 1) % bumps];
      const midA = ((i + 0.5) / bumps) * Math.PI * 2;
      const ctrlX = cx + Math.cos(midA) * baseRx * 1.24;
      const ctrlY = cy + Math.sin(midA) * baseRy * 1.24;
      segs.push(`Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
    }
    segs.push('Z');
    return segs.join(' ');
  }
  if (shape === 'scallop') {
    const lobes = 18;
    const rOuterX = rx * 1.08;
    const rOuterY = ry * 1.08;
    const rInnerX = rx * 0.95;
    const rInnerY = ry * 0.95;
    const segs: string[] = [];
    for (let i = 0; i < lobes; i++) {
      const a1 = (i / lobes) * Math.PI * 2;
      const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
      const a2 = ((i + 1) / lobes) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * rInnerX;
      const y1 = cy + Math.sin(a1) * rInnerY;
      const xc = cx + Math.cos(aMid) * rOuterX;
      const yc = cy + Math.sin(aMid) * rOuterY;
      const x2 = cx + Math.cos(a2) * rInnerX;
      const y2 = cy + Math.sin(a2) * rInnerY;
      if (i === 0) segs.push(`M ${x1.toFixed(1)} ${y1.toFixed(1)}`);
      segs.push(`Q ${xc.toFixed(1)} ${yc.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
    segs.push('Z');
    return segs.join(' ');
  }
  return `M ${cx - rx} ${cy - ry} H ${cx + rx} V ${cy + ry} H ${cx - rx} Z`;
}

/**
 * Traces the outer contour of a binary alpha canvas using Moore-Neighbor tracing
 * on a downsampled mask, followed by Chaikin smoothing for silky cut-lines.
 */
function traceAlphaContourToSvgPath(
  sourceCanvas: HTMLCanvasElement,
  extraOffsetPx: number
): string {
  const sw = sourceCanvas.width;
  const sh = sourceCanvas.height;
  const maxGrid = 140;
  const scale = Math.min(1, maxGrid / Math.max(sw, sh));
  const gw = Math.max(16, Math.round(sw * scale));
  const gh = Math.max(16, Math.round(sh * scale));

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = gw;
  maskCanvas.height = gh;
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true })!;

  // Stamp dilated silhouette onto small mask canvas for clean outer offset
  const dilate = Math.max(1, extraOffsetPx * scale);
  const steps = 16;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    mctx.drawImage(
      sourceCanvas,
      Math.cos(angle) * dilate,
      Math.sin(angle) * dilate,
      gw,
      gh
    );
  }
  mctx.drawImage(sourceCanvas, 0, 0, gw, gh);

  const imgData = mctx.getImageData(0, 0, gw, gh).data;
  const solid = new Uint8Array(gw * gh);
  let startX = -1;
  let startY = -1;

  for (let y = 1; y < gh - 1; y++) {
    for (let x = 1; x < gw - 1; x++) {
      if (imgData[(y * gw + x) * 4 + 3] > 35) {
        solid[y * gw + x] = 1;
        if (startX === -1) {
          startX = x;
          startY = y;
        }
      }
    }
  }

  if (startX === -1) {
    return `M 4 4 H ${sw - 4} V ${sh - 4} H 4 Z`;
  }

  // Moore-Neighbor contour tracing (clockwise)
  const dirs = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ];

  const boundary: { x: number; y: number }[] = [];
  let cx = startX;
  let cy = startY;
  let backDir = 0; // came from left
  const maxSteps = gw * gh * 2;

  for (let step = 0; step < maxSteps; step++) {
    boundary.push({ x: cx / scale, y: cy / scale });
    let found = false;
    for (let i = 1; i <= 8; i++) {
      const d = (backDir + i) % 8;
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx >= 0 && nx < gw && ny >= 0 && ny < gh && solid[ny * gw + nx]) {
        cx = nx;
        cy = ny;
        backDir = (d + 4) % 8;
        found = true;
        break;
      }
    }
    if (!found || (cx === startX && cy === startY && step > 4)) {
      break;
    }
  }

  if (boundary.length < 4) {
    return `M 4 4 H ${sw - 4} V ${sh - 4} H 4 Z`;
  }

  // Downsample boundary points for clean smooth curves
  const stride = Math.max(1, Math.floor(boundary.length / 64));
  let simplified: { x: number; y: number }[] = [];
  for (let i = 0; i < boundary.length; i += stride) {
    simplified.push(boundary[i]);
  }

  // Apply 2 passes of Chaikin smoothing for gentle, scissors-friendly die-cut contours
  for (let pass = 0; pass < 2; pass++) {
    const next: { x: number; y: number }[] = [];
    const n = simplified.length;
    for (let i = 0; i < n; i++) {
      const p0 = simplified[i];
      const p1 = simplified[(i + 1) % n];
      next.push({
        x: p0.x * 0.75 + p1.x * 0.25,
        y: p0.y * 0.75 + p1.y * 0.25,
      });
      next.push({
        x: p0.x * 0.25 + p1.x * 0.75,
        y: p0.y * 0.25 + p1.y * 0.75,
      });
    }
    simplified = next;
  }

  const parts = [`M ${simplified[0].x.toFixed(1)} ${simplified[0].y.toFixed(1)}`];
  for (let i = 1; i < simplified.length; i++) {
    parts.push(`L ${simplified[i].x.toFixed(1)} ${simplified[i].y.toFixed(1)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Renders the core artwork of any sticker item (without die-cut border) onto a crisp canvas.
 */
async function renderCoreArtworkCanvas(
  item: StickerItem,
  pixelScale: number
): Promise<HTMLCanvasElement> {
  const w = Math.max(8, Math.round(item.width * pixelScale));
  const h = Math.max(8, Math.round(item.height * pixelScale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.save();
  if (item.flipX || item.flipY) {
    ctx.translate(item.flipX ? w : 0, item.flipY ? h : 0);
    ctx.scale(item.flipX ? -1 : 1, item.flipY ? -1 : 1);
  }

  if (item.type === 'image') {
    try {
      const img = await loadImage(item.src);
      const source = item.removeBgEnabled
        ? getEdgeRemovedCanvas(
            img,
            item.src,
            item.removeBgTolerance,
            Math.max(512, Math.round(Math.max(w, h) * 1.2))
          )
        : img;

      const srcW = source instanceof HTMLCanvasElement ? source.width : source.naturalWidth || w;
      const srcH = source instanceof HTMLCanvasElement ? source.height : source.naturalHeight || h;
      const fit = Math.min(w / srcW, h / srcH);
      const dw = srcW * fit;
      const dh = srcH * fit;
      ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } catch {
      // Graceful fallback drawing if an image fails to load
      ctx.fillStyle = '#FCE4EC';
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, 16);
      ctx.fill();
    }
  } else if (item.type === 'icon') {
    const svgString = buildIconSvgString(item.iconId, {
      primaryColor: item.primaryColor,
      secondaryColor: item.secondaryColor,
      strokeColor: item.strokeColor,
      strokeWidth: item.strokeWidth,
    });
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
    const img = await loadImage(svgUrl);
    ctx.drawImage(img, 0, 0, w, h);
  } else if (item.type === 'text') {
    const scaledSize = Math.max(10, item.fontSize * pixelScale);
    ctx.font = `${item.fontWeight} ${scaledSize}px "${item.fontFamily}", sans-serif`;
    ctx.fillStyle = item.textColor;
    ctx.textBaseline = 'middle';
    ctx.textAlign = item.textAlign;

    const lines = (item.text || 'Adesivo').split('\n');
    const lineHeight = scaledSize * 1.18;
    const totalH = lines.length * lineHeight;
    const startY = h / 2 - totalH / 2 + lineHeight / 2;

    const drawX =
      item.textAlign === 'left'
        ? 8 * pixelScale
        : item.textAlign === 'right'
        ? w - 8 * pixelScale
        : w / 2;

    lines.forEach((line, idx) => {
      const y = startY + idx * lineHeight;
      if (item.letterSpacing && Math.abs(item.letterSpacing) > 0.1) {
        // Manual letter spacing for canvas consistency
        const chars = Array.from(line);
        const spacingPx = item.letterSpacing * pixelScale;
        const widths = chars.map((ch) => ctx.measureText(ch).width);
        const totalW =
          widths.reduce((a, b) => a + b, 0) + spacingPx * Math.max(0, chars.length - 1);
        let curX =
          item.textAlign === 'left'
            ? drawX
            : item.textAlign === 'right'
            ? drawX - totalW
            : drawX - totalW / 2;
        ctx.textAlign = 'left';
        chars.forEach((ch, ci) => {
          ctx.fillText(ch, curX, y);
          curX += widths[ci] + spacingPx;
        });
        ctx.textAlign = item.textAlign;
      } else {
        ctx.fillText(line, drawX, y);
      }
    });
  }

  ctx.restore();
  return canvas;
}

/**
 * Generates a solid-color or pastel-rainbow dilated silhouette mask of a canvas.
 */
function createDilatedSilhouette(
  artwork: HTMLCanvasElement,
  canvasW: number,
  canvasH: number,
  offsetX: number,
  offsetY: number,
  radius: number,
  fillStyle: string | CanvasGradient
): HTMLCanvasElement {
  const sil = document.createElement('canvas');
  sil.width = canvasW;
  sil.height = canvasH;
  const sctx = sil.getContext('2d')!;

  if (radius <= 0.5) {
    sctx.drawImage(artwork, offsetX, offsetY);
  } else {
    const steps = Math.max(20, Math.min(48, Math.round(radius * 2.2)));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      sctx.drawImage(
        artwork,
        offsetX + Math.cos(angle) * radius,
        offsetY + Math.sin(angle) * radius
      );
    }
    // Fill interior gap for large radii with a mid-ring
    if (radius > 8) {
      const innerR = radius * 0.52;
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        sctx.drawImage(
          artwork,
          offsetX + Math.cos(angle) * innerR,
          offsetY + Math.sin(angle) * innerR
        );
      }
    }
    sctx.drawImage(artwork, offsetX, offsetY);
  }

  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = fillStyle;
  sctx.fillRect(0, 0, canvasW, canvasH);
  sctx.globalCompositeOperation = 'source-over';
  return sil;
}

/**
 * Renders a complete sticker (with its die-cut border, style, and optional shadow)
 * onto an offscreen canvas + computes its automatic cut-line contour path.
 */
export async function renderCompleteStickerCanvas(
  item: StickerItem,
  pixelScale: number,
  options?: { includeShadow?: boolean; computeContour?: boolean }
): Promise<{
  canvas: HTMLCanvasElement;
  contourPath: string;
  padPx: number;
}> {
  const includeShadow = options?.includeShadow ?? item.shadowEnabled;
  const computeContour = options?.computeContour ?? true;

  const borderPx = item.borderEnabled ? item.borderWidth * pixelScale : 0;
  const cutExtraPx = item.cutEnabled ? item.cutOffset * pixelScale : 0;
  const shadowPad = includeShadow ? 14 * pixelScale : 0;
  const padPx = Math.ceil(borderPx + cutExtraPx + shadowPad + 10 * pixelScale);

  const artwork = await renderCoreArtworkCanvas(item, pixelScale);
  const canvasW = artwork.width + padPx * 2;
  const canvasH = artwork.height + padPx * 2;

  const out = document.createElement('canvas');
  out.width = canvasW;
  out.height = canvasH;
  const ctx = out.getContext('2d')!;

  const cx = canvasW / 2;
  const cy = canvasH / 2;

  // Build border fill style
  let borderFill: string | CanvasGradient = item.borderColor;
  if (item.borderStyle === 'pastel-rainbow') {
    const grad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    grad.addColorStop(0, '#FFD6E7');
    grad.addColorStop(0.28, '#FFF2B8');
    grad.addColorStop(0.55, '#CCF2E2');
    grad.addColorStop(0.8, '#D7ECFF');
    grad.addColorStop(1, '#E6D6FF');
    borderFill = grad;
  }

  // Layer used for contour tracing (represents the outer vinyl edge)
  let vinylShapeCanvas: HTMLCanvasElement = artwork;
  let contourPath = '';

  if (item.cutShape !== 'auto-contour') {
    // Geometric die-cut badge shape (circle, rounded-rect, heart, cloud, scallop)
    const rx = artwork.width / 2 + borderPx * 0.95;
    const ry = artwork.height / 2 + borderPx * 0.95;

    ctx.save();
    if (includeShadow) {
      ctx.shadowColor = 'rgba(72, 48, 62, 0.22)';
      ctx.shadowBlur = 10 * pixelScale;
      ctx.shadowOffsetY = 3.5 * pixelScale;
    }

    if (item.borderEnabled) {
      traceGeometricShape(ctx, item.cutShape, cx, cy, rx, ry);
      ctx.fillStyle = borderFill;
      ctx.fill();

      if (item.borderStyle === 'dashed') {
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = item.borderColor === '#FFFFFF' ? '#E4A7BC' : '#FFFFFF';
        ctx.lineWidth = Math.max(1.5, 2 * pixelScale);
        ctx.setLineDash([5 * pixelScale, 4 * pixelScale]);
        traceGeometricShape(ctx, item.cutShape, cx, cy, rx - 3.5 * pixelScale, ry - 3.5 * pixelScale);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (item.borderStyle === 'double') {
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = item.borderColor === '#FFFFFF' ? '#F3B8CC' : '#FFFFFF';
        ctx.lineWidth = Math.max(1.5, 2 * pixelScale);
        traceGeometricShape(ctx, item.cutShape, cx, cy, rx - 4 * pixelScale, ry - 4 * pixelScale);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Draw artwork centered inside geometric shape
    ctx.drawImage(artwork, padPx, padPx);

    if (computeContour) {
      contourPath = buildGeometricSvgPath(
        item.cutShape,
        cx,
        cy,
        rx + cutExtraPx,
        ry + cutExtraPx
      );
    }
  } else {
    // Automatic Silhouette Die-Cut Contour!
    let mainBorderSil: HTMLCanvasElement | null = null;
    if (item.borderEnabled && borderPx > 0) {
      mainBorderSil = createDilatedSilhouette(
        artwork,
        canvasW,
        canvasH,
        padPx,
        padPx,
        borderPx,
        borderFill
      );

      ctx.save();
      if (includeShadow) {
        ctx.shadowColor = 'rgba(72, 48, 62, 0.22)';
        ctx.shadowBlur = 9 * pixelScale;
        ctx.shadowOffsetY = 3.5 * pixelScale;
      }
      ctx.drawImage(mainBorderSil, 0, 0);
      ctx.restore();

      if (item.borderStyle === 'double' && borderPx >= 5 * pixelScale) {
        const innerRing = createDilatedSilhouette(
          artwork,
          canvasW,
          canvasH,
          padPx,
          padPx,
          borderPx * 0.55,
          item.borderColor === '#FFFFFF' ? '#F7C6D7' : '#FFFFFF'
        );
        ctx.drawImage(innerRing, 0, 0);
      } else if (item.borderStyle === 'dashed') {
        // Draw dashed inner stitch contour using traced path of the silhouette
        const stitchPath = traceAlphaContourToSvgPath(mainBorderSil, 0);
        const path2d = new Path2D(stitchPath);
        ctx.save();
        ctx.strokeStyle = item.borderColor === '#FFFFFF' ? '#E5A1B8' : '#FFFFFF';
        ctx.lineWidth = Math.max(1.4, 1.8 * pixelScale);
        ctx.setLineDash([4.5 * pixelScale, 3.5 * pixelScale]);
        ctx.stroke(path2d);
        ctx.restore();
      }

      vinylShapeCanvas = mainBorderSil;
    } else {
      // No border, draw artwork with optional shadow directly
      ctx.save();
      if (includeShadow) {
        ctx.shadowColor = 'rgba(72, 48, 62, 0.2)';
        ctx.shadowBlur = 8 * pixelScale;
        ctx.shadowOffsetY = 3 * pixelScale;
      }
      ctx.drawImage(artwork, padPx, padPx);
      ctx.restore();

      // Build padded canvas for contour tracing
      const paddedArt = document.createElement('canvas');
      paddedArt.width = canvasW;
      paddedArt.height = canvasH;
      paddedArt.getContext('2d')!.drawImage(artwork, padPx, padPx);
      vinylShapeCanvas = paddedArt;
    }

    // Draw crisp foreground artwork on top of border
    if (item.borderEnabled && borderPx > 0) {
      ctx.drawImage(artwork, padPx, padPx);
    }

    if (computeContour) {
      contourPath = traceAlphaContourToSvgPath(
        vinylShapeCanvas,
        Math.max(1, cutExtraPx)
      );
    }
  }

  return {
    canvas: out,
    contourPath,
    padPx,
  };
}

/**
 * Generates a cached preview visual (DataURL + SVG contour path) for live canvas rendering.
 */
export async function getProcessedStickerVisual(
  item: StickerItem
): Promise<ProcessedStickerVisual> {
  const key = JSON.stringify({
    type: item.type,
    w: Math.round(item.width),
    h: Math.round(item.height),
    fx: item.flipX,
    fy: item.flipY,
    be: item.borderEnabled,
    bw: item.borderWidth,
    bc: item.borderColor,
    bs: item.borderStyle,
    sh: item.shadowEnabled,
    ce: item.cutEnabled,
    cs: item.cutShape,
    co: item.cutOffset,
    ...(item.type === 'image'
      ? { src: item.src, rbg: item.removeBgEnabled, tol: item.removeBgTolerance }
      : item.type === 'icon'
      ? {
          id: item.iconId,
          p: item.primaryColor,
          s: item.secondaryColor,
          st: item.strokeColor,
          sw: item.strokeWidth,
        }
      : {
          t: item.text,
          ff: item.fontFamily,
          fs: item.fontSize,
          fw: item.fontWeight,
          tc: item.textColor,
          ls: item.letterSpacing,
          ta: item.textAlign,
        }),
  });

  const cached = visualCache.get(key);
  if (cached) return cached;

  const previewScale = 1.5; // crisp HiDPI preview without slowing down drag
  const { canvas, contourPath, padPx } = await renderCompleteStickerCanvas(
    item,
    previewScale,
    { includeShadow: item.shadowEnabled, computeContour: true }
  );

  const visual: ProcessedStickerVisual = {
    dataUrl: canvas.toDataURL('image/png'),
    contourPath,
    canvasWidth: canvas.width,
    canvasHeight: canvas.height,
    padPx: padPx / previewScale,
  };

  if (visualCache.size > 80) {
    const firstKey = visualCache.keys().next().value;
    if (firstKey) visualCache.delete(firstKey);
  }
  visualCache.set(key, visual);
  return visual;
}

/**
 * Renders the sheet background pattern directly onto a 2D Canvas (used for 300 DPI PNG & PDF export).
 */
export function drawSheetBackgroundOnCanvas(
  ctx: CanvasRenderingContext2D,
  bg: SheetBackground,
  width: number,
  height: number,
  scale: number
): void {
  if (bg.pattern === 'transparent') {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  ctx.fillStyle = bg.baseColor;
  ctx.fillRect(0, 0, width, height);

  if (bg.pattern === 'solid') return;

  const tileBase = Math.max(16, Math.round(34 * bg.patternScale * scale));
  const tile = document.createElement('canvas');
  tile.width = tileBase;
  tile.height = tileBase;
  const tctx = tile.getContext('2d')!;
  tctx.globalAlpha = bg.patternOpacity;
  tctx.fillStyle = bg.patternColor;
  tctx.strokeStyle = bg.patternColor;

  if (bg.pattern === 'dots') {
    const r = Math.max(2, tileBase * 0.14);
    tctx.beginPath();
    tctx.arc(tileBase * 0.25, tileBase * 0.25, r, 0, Math.PI * 2);
    tctx.arc(tileBase * 0.75, tileBase * 0.75, r, 0, Math.PI * 2);
    tctx.fill();
  } else if (bg.pattern === 'stripes-v') {
    tctx.fillRect(0, 0, tileBase * 0.44, tileBase);
  } else if (bg.pattern === 'stripes-h') {
    tctx.fillRect(0, 0, tileBase, tileBase * 0.44);
  } else if (bg.pattern === 'stripes-d') {
    tctx.lineWidth = tileBase * 0.26;
    tctx.beginPath();
    tctx.moveTo(-tileBase * 0.5, tileBase * 0.5);
    tctx.lineTo(tileBase * 0.5, -tileBase * 0.5);
    tctx.moveTo(0, tileBase);
    tctx.lineTo(tileBase, 0);
    tctx.moveTo(tileBase * 0.5, tileBase * 1.5);
    tctx.lineTo(tileBase * 1.5, tileBase * 0.5);
    tctx.stroke();
  } else if (bg.pattern === 'gingham') {
    tctx.globalAlpha = bg.patternOpacity * 0.55;
    tctx.fillRect(0, 0, tileBase * 0.5, tileBase);
    tctx.fillRect(0, 0, tileBase, tileBase * 0.5);
  } else if (bg.pattern === 'grid') {
    tctx.lineWidth = Math.max(1, scale * 1.1);
    tctx.beginPath();
    tctx.moveTo(0, 0);
    tctx.lineTo(tileBase, 0);
    tctx.moveTo(0, 0);
    tctx.lineTo(0, tileBase);
    tctx.stroke();
  } else if (bg.pattern === 'hearts') {
    const drawHeart = (hx: number, hy: number, size: number) => {
      tctx.beginPath();
      tctx.moveTo(hx, hy + size * 0.7);
      tctx.bezierCurveTo(hx - size, hy + size * 0.1, hx - size * 0.9, hy - size * 0.7, hx, hy - size * 0.2);
      tctx.bezierCurveTo(hx + size * 0.9, hy - size * 0.7, hx + size, hy + size * 0.1, hx, hy + size * 0.7);
      tctx.fill();
    };
    const s = tileBase * 0.18;
    drawHeart(tileBase * 0.28, tileBase * 0.3, s);
    drawHeart(tileBase * 0.78, tileBase * 0.78, s * 0.85);
  } else if (bg.pattern === 'stars') {
    const drawStar = (sx: number, sy: number, r: number) => {
      tctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = sx + Math.cos(a) * rad;
        const py = sy + Math.sin(a) * rad;
        if (i === 0) tctx.moveTo(px, py);
        else tctx.lineTo(px, py);
      }
      tctx.closePath();
      tctx.fill();
    };
    drawStar(tileBase * 0.28, tileBase * 0.28, tileBase * 0.16);
    drawStar(tileBase * 0.78, tileBase * 0.76, tileBase * 0.12);
  } else if (bg.pattern === 'waves') {
    tctx.lineWidth = Math.max(1.4, tileBase * 0.08);
    tctx.beginPath();
    tctx.moveTo(0, tileBase * 0.5);
    tctx.quadraticCurveTo(tileBase * 0.25, tileBase * 0.2, tileBase * 0.5, tileBase * 0.5);
    tctx.quadraticCurveTo(tileBase * 0.75, tileBase * 0.8, tileBase, tileBase * 0.5);
    tctx.stroke();
  }

  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }
}

export interface SheetExportOptions {
  includeBackground: boolean;
  includeCutLines: boolean;
  includeCropMarks: boolean;
  includeShadows: boolean;
  highDpi?: boolean; // default true (300 DPI)
}

/**
 * Renders the full sticker sheet onto a single high-resolution canvas (up to 300 DPI).
 */
export async function renderFullSheetCanvas(
  sheet: StickerSheet,
  options: SheetExportOptions
): Promise<HTMLCanvasElement> {
  const preset = SHEET_PRESETS[sheet.presetId];
  const scale = options.highDpi === false ? 1.5 : preset.exportWidthPx / preset.widthPx;
  const outW = Math.round(preset.widthPx * scale);
  const outH = Math.round(preset.heightPx * scale);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  if (options.includeBackground) {
    drawSheetBackgroundOnCanvas(ctx, sheet.background, outW, outH, scale);
  }

  // Render items from bottom layer to top layer
  for (const item of sheet.items) {
    if (!item.visible) continue;
    const { canvas: stickerCanvas, contourPath } = await renderCompleteStickerCanvas(
      item,
      scale,
      {
        includeShadow: options.includeShadows && item.shadowEnabled,
        computeContour: options.includeCutLines && item.cutEnabled,
      }
    );

    ctx.save();
    ctx.globalAlpha = item.opacity;
    ctx.translate(item.x * scale, item.y * scale);
    ctx.rotate((item.rotation * Math.PI) / 180);
    ctx.drawImage(
      stickerCanvas,
      -stickerCanvas.width / 2,
      -stickerCanvas.height / 2
    );

    if (options.includeCutLines && item.cutEnabled && contourPath) {
      ctx.globalAlpha = 0.85;
      ctx.translate(-stickerCanvas.width / 2, -stickerCanvas.height / 2);
      ctx.strokeStyle = item.cutLineColor || '#D95B82';
      ctx.lineWidth = Math.max(1.2, 1.35 * scale);
      ctx.setLineDash([6 * scale, 4 * scale]);
      ctx.stroke(new Path2D(contourPath));
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // Optional home-print registration / crop corner marks
  if (options.includeCropMarks) {
    const m = Math.round(18 * scale);
    const len = Math.round(14 * scale);
    ctx.save();
    ctx.strokeStyle = '#6B4E57';
    ctx.lineWidth = Math.max(1.2, 1.2 * scale);

    // Top-left L mark + solid registration square for Silhouette/home cutting
    ctx.fillStyle = '#3A2D34';
    ctx.fillRect(m, m, Math.round(7 * scale), Math.round(7 * scale));

    // Top-right L mark
    ctx.beginPath();
    ctx.moveTo(outW - m - len, m);
    ctx.lineTo(outW - m, m);
    ctx.lineTo(outW - m, m + len);
    // Bottom-left L mark
    ctx.moveTo(m, outH - m - len);
    ctx.lineTo(m, outH - m);
    ctx.lineTo(m + len, outH - m);
    // Bottom-right L mark
    ctx.moveTo(outW - m - len, outH - m);
    ctx.lineTo(outW - m, outH - m);
    ctx.lineTo(outW - m, outH - m - len);
    ctx.stroke();
    ctx.restore();
  }

  return canvas;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function slugify(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'cartela-mimostickers'
  );
}

export async function exportSheetPNG(
  sheet: StickerSheet,
  options: SheetExportOptions
): Promise<void> {
  const canvas = await renderFullSheetCanvas(sheet, options);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (blob) {
    triggerDownload(blob, `${slugify(sheet.title)}-300dpi.png`);
  }
}

export async function exportSheetPDF(
  sheet: StickerSheet,
  options: SheetExportOptions
): Promise<void> {
  const preset = SHEET_PRESETS[sheet.presetId];
  const canvas = await renderFullSheetCanvas(sheet, options);
  const imgData = canvas.toDataURL('image/png', 1);

  const orientation = preset.widthMm > preset.heightMm ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [preset.widthMm, preset.heightMm],
    compress: true,
  });

  pdf.addImage(imgData, 'PNG', 0, 0, preset.widthMm, preset.heightMm, undefined, 'FAST');
  pdf.save(`${slugify(sheet.title)}-impressao-300dpi.pdf`);
}

/**
 * Exports a single sticker item as a high-resolution transparent PNG
 * ready to drag & move individually in GoodNotes, Notability, Procreate, Canva, or WhatsApp.
 */
export async function exportSingleStickerPNG(
  item: StickerItem,
  includeShadow = false
): Promise<void> {
  const { canvas } = await renderCompleteStickerCanvas(item, 3, {
    includeShadow,
    computeContour: false,
  });
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (blob) {
    triggerDownload(blob, `${slugify(item.name)}-sticker.png`);
  }
}

/**
 * Exports a ZIP pack containing EVERY visible sticker rendered individually as a
 * high-resolution transparent PNG (so users can open and move each sticker separately
 * in GoodNotes, Notability, Samsung Notes, Procreate, Canva, or WhatsApp) + full sheet preview.
 */
export async function exportDigitalZipPack(
  sheet: StickerSheet,
  includeShadow: boolean
): Promise<number> {
  const zip = new JSZip();
  const folder = zip.folder('stickers-individuais-png')!;
  const visibleItems = sheet.items.filter((i) => i.visible);

  for (let idx = 0; idx < visibleItems.length; idx++) {
    const item = visibleItems[idx];
    const { canvas } = await renderCompleteStickerCanvas(item, 3, {
      includeShadow,
      computeContour: false,
    });
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1)
    );
    if (blob) {
      const num = String(idx + 1).padStart(2, '0');
      folder.file(`${num}-${slugify(item.name)}.png`, blob);
    }
  }

  // Also include full sheet reference PNG
  const previewCanvas = await renderFullSheetCanvas(sheet, {
    includeBackground: true,
    includeCutLines: false,
    includeCropMarks: false,
    includeShadows: true,
    highDpi: false,
  });
  const sheetBlob = await new Promise<Blob | null>((resolve) =>
    previewCanvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (sheetBlob) {
    zip.file(`cartela-completa-${slugify(sheet.title)}.png`, sheetBlob);
  }

  zip.file(
    'COMO-USAR-STICKERS-DIGITAIS.txt',
    [
      `MimoStickers — Pacote Digital: ${sheet.title}`,
      '======================================================',
      '',
      `Total de adesivos individuais incluidos: ${visibleItems.length}`,
      '',
      'Todos os adesivos na pasta "stickers-individuais-png" estao salvos',
      'com fundo transparente e borda recortada em alta definicao (PNG).',
      '',
      'Como mover cada adesivo individualmente nos seus apps:',
      '• GoodNotes / Notability / Samsung Notes: Extraia o ZIP, abra a pasta',
      '  de adesivos lado a lado (Split View) e arraste cada PNG para seu caderno.',
      '• Procreate / Canva / Figma: Importe os PNGs individuais da pasta e',
      '  posicione, gire e redimensione cada adesivo livremente.',
      '• WhatsApp / Telegram: Use os PNGs transparentes em qualquer app de figurinhas.',
    ].join('\n')
  );

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, `${slugify(sheet.title)}-pack-digital-individual.zip`);
  return visibleItems.length;
}

/**
 * Exports a millimeter-accurate vector SVG of all die-cut outlines
 * for cutting plotters (Silhouette, Cricut, Brother ScanNCut) or precision guides.
 */
export async function exportCutLinesSVG(sheet: StickerSheet): Promise<void> {
  const preset = SHEET_PRESETS[sheet.presetId];
  const paths: string[] = [];

  for (const item of sheet.items) {
    if (!item.visible || !item.cutEnabled) continue;
    const { canvas, contourPath } = await renderCompleteStickerCanvas(item, 1, {
      includeShadow: false,
      computeContour: true,
    });
    if (!contourPath) continue;
    const tx = item.x - canvas.width / 2;
    const ty = item.y - canvas.height / 2;
    paths.push(
      `  <g transform="translate(${item.x.toFixed(2)}, ${item.y.toFixed(2)}) rotate(${item.rotation.toFixed(2)}) translate(${(-canvas.width / 2).toFixed(2)}, ${(-canvas.height / 2).toFixed(2)})">\n` +
        `    <path d="${contourPath}" fill="none" stroke="${item.cutLineColor || '#D95B82'}" stroke-width="1" vector-effect="non-scaling-stroke" />\n` +
        `  </g>`
    );
    void tx;
    void ty;
  }

  const svg = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${preset.widthMm}mm" height="${preset.heightMm}mm" viewBox="0 0 ${preset.widthPx} ${preset.heightPx}">`,
    `  <!-- MimoStickers Auto Cut-Lines (${preset.name}: ${preset.widthMm}x${preset.heightMm}mm) -->`,
    ...paths,
    `</svg>`,
  ].join('\n');

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${slugify(sheet.title)}-linhas-de-corte.svg`);
}

function getStickerHaloPad(item: StickerItem): number {
  const b = item.borderEnabled ? item.borderWidth : 0;
  const c = item.cutEnabled ? item.cutOffset : 0;
  return b + c + 6;
}

function fitItemToBox(
  item: StickerItem,
  maxW: number,
  maxH: number,
  allowUpscale = false
): Pick<StickerItem, 'width' | 'height'> & { fontSize?: number } {
  const pad = getStickerHaloPad(item) * 2;
  const availW = Math.max(36, maxW - pad);
  const availH = Math.max(36, maxH - pad);
  const rawScale = Math.min(availW / Math.max(1, item.width), availH / Math.max(1, item.height));
  const scale = allowUpscale ? Math.min(1.35, rawScale) : Math.min(1, rawScale);
  const nextW = Math.max(36, Math.round(item.width * scale));
  const nextH = Math.max(28, Math.round(item.height * scale));
  if (item.type === 'text') {
    return {
      width: nextW,
      height: nextH,
      fontSize: Math.max(14, Math.min(72, Math.round(item.fontSize * scale))),
    };
  }
  return { width: nextW, height: nextH };
}

/**
 * Organizes all visible, unlocked stickers on the sheet using one of 6 predefined
 * editorial & print-ready layout presets.
 */
export function arrangeSheetItems(
  sheet: StickerSheet,
  presetId: ArrangePresetId,
  autoFitSizes = true
): StickerItem[] {
  const paper = SHEET_PRESETS[sheet.presetId];
  const movable = sheet.items.filter((i) => i.visible && !i.locked);
  if (movable.length === 0) return sheet.items;

  const updates = new Map<string, Partial<StickerItem>>();
  const marginX = 44;
  const marginY = 46;
  const usableW = paper.widthPx - marginX * 2;
  const usableH = paper.heightPx - marginY * 2;

  const applyUpdate = (item: StickerItem, patch: Partial<StickerItem>) => {
    updates.set(item.id, patch);
  };

  // Helper to place a list of items in centered rows inside a bounding box
  const layoutBalancedGrid = (
    list: StickerItem[],
    boxX: number,
    boxY: number,
    boxW: number,
    boxH: number,
    options?: {
      colsOverride?: number;
      staggered?: boolean;
      resetRotation?: boolean;
      playfulTilts?: boolean;
    }
  ) => {
    if (list.length === 0) return;
    const cols =
      options?.colsOverride ??
      Math.max(1, Math.min(4, Math.ceil(Math.sqrt((list.length * boxW) / Math.max(1, boxH)))));
    const rows = Math.ceil(list.length / cols);
    const cellW = boxW / cols;
    const cellH = boxH / rows;
    const tilts = [-6, 5, -4, 6, -5, 4, -3, 5];

    for (let r = 0; r < rows; r++) {
      const rowItems = list.slice(r * cols, (r + 1) * cols);
      const countInRow = rowItems.length;
      const rowWidth = countInRow * cellW;
      let rowStartX = boxX + (boxW - rowWidth) / 2;

      // Gentle honeycomb horizontal shift on alternating rows for scrapbook feel
      if (options?.staggered && rows > 1 && countInRow === cols && cols >= 2) {
        const shift = (r % 2 === 0 ? -1 : 1) * Math.min(18, cellW * 0.08);
        rowStartX += shift;
      }

      rowItems.forEach((item, c) => {
        const idx = r * cols + c;
        const sizePatch = autoFitSizes
          ? fitItemToBox(item, cellW * 0.92, cellH * 0.9, true)
          : {};
        const cx = Math.round(rowStartX + cellW * (c + 0.5));
        const cy = Math.round(boxY + cellH * (r + 0.5));
        const rotation = options?.playfulTilts
          ? tilts[idx % tilts.length]
          : options?.resetRotation
          ? 0
          : item.rotation;

        applyUpdate(item, {
          ...sizePatch,
          x: Math.max(marginX + 24, Math.min(paper.widthPx - marginX - 24, cx)),
          y: Math.max(marginY + 24, Math.min(paper.heightPx - marginY - 24, cy)),
          rotation,
        });
      });
    }
  };

  if (presetId === 'grid-uniform') {
    layoutBalancedGrid(movable, marginX, marginY, usableW, usableH, {
      resetRotation: true,
    });
  } else if (presetId === 'title-grid') {
    const titleItem = movable.find((i) => i.type === 'text') || null;
    const rest = titleItem ? movable.filter((i) => i.id !== titleItem.id) : movable;
    let gridTop = marginY;

    if (titleItem) {
      const titleH = Math.min(92, Math.max(56, titleItem.height));
      const titleFit: Partial<{ width: number; height: number; fontSize?: number }> = autoFitSizes
        ? fitItemToBox(titleItem, usableW * 0.88, titleH, false)
        : {};
      const finalH = titleFit.height ?? titleItem.height;
      applyUpdate(titleItem, {
        ...titleFit,
        x: Math.round(paper.widthPx / 2),
        y: Math.round(marginY + finalH / 2 + 8),
        rotation: 0,
      });
      gridTop = marginY + finalH + 34;
    }

    layoutBalancedGrid(
      rest,
      marginX,
      gridTop,
      usableW,
      Math.max(120, paper.heightPx - gridTop - marginY),
      { resetRotation: true }
    );
  } else if (presetId === 'compact-pack') {
    // Shelf-packing for maximum paper efficiency when printing at home
    const gap = 10;
    const padX = 32;
    const padY = 34;
    const maxRowW = paper.widthPx - padX * 2;
    const maxBoxH = paper.heightPx - padY * 2;

    // Sort tallest first for tighter shelves
    const sorted = [...movable].sort((a, b) => b.height - a.height);

    // Estimate a uniform compact scale factor if total area exceeds sheet area
    const totalArea = sorted.reduce((acc, it) => {
      const p = getStickerHaloPad(it) * 2;
      return acc + (it.width + p + gap) * (it.height + p + gap);
    }, 0);
    const sheetArea = maxRowW * maxBoxH * 0.82;
    const globalScale =
      autoFitSizes && totalArea > sheetArea
        ? Math.max(0.45, Math.sqrt(sheetArea / totalArea))
        : 1;

    interface ShelfRow {
      items: { item: StickerItem; w: number; h: number; pad: number; fontSize?: number }[];
      totalW: number;
      maxH: number;
    }

    const shelves: ShelfRow[] = [];
    let currentRow: ShelfRow = { items: [], totalW: 0, maxH: 0 };

    for (const item of sorted) {
      const pad = getStickerHaloPad(item);
      const w = Math.max(36, Math.round(item.width * globalScale));
      const h = Math.max(28, Math.round(item.height * globalScale));
      const fullW = Math.min(maxRowW, w + pad * 2);
      const fullH = h + pad * 2;
      const fontSize =
        item.type === 'text'
          ? Math.max(14, Math.round(item.fontSize * globalScale))
          : undefined;

      if (currentRow.items.length > 0 && currentRow.totalW + gap + fullW > maxRowW) {
        shelves.push(currentRow);
        currentRow = { items: [], totalW: 0, maxH: 0 };
      }

      currentRow.items.push({ item, w, h, pad, fontSize });
      currentRow.totalW += (currentRow.items.length > 1 ? gap : 0) + fullW;
      currentRow.maxH = Math.max(currentRow.maxH, fullH);
    }
    if (currentRow.items.length > 0) shelves.push(currentRow);

    const totalPackedH =
      shelves.reduce((acc, r) => acc + r.maxH, 0) + Math.max(0, shelves.length - 1) * gap;
    let cursorY = padY + Math.max(0, (maxBoxH - totalPackedH) / 2);

    for (const row of shelves) {
      let cursorX = padX + Math.max(0, (maxRowW - row.totalW) / 2);
      for (const entry of row.items) {
        const fullW = entry.w + entry.pad * 2;
        const patch: Partial<StickerItem> = {
          x: Math.round(cursorX + fullW / 2),
          y: Math.round(cursorY + row.maxH / 2),
          rotation: 0,
        };
        if (autoFitSizes && globalScale < 0.99) {
          patch.width = entry.w;
          patch.height = entry.h;
          if (entry.fontSize !== undefined && entry.item.type === 'text') {
            (patch as Partial<typeof entry.item>).fontSize = entry.fontSize;
          }
        }
        applyUpdate(entry.item, patch);
        cursorX += fullW + gap;
      }
      cursorY += row.maxH + gap;
    }
  } else if (presetId === 'scrapbook-playful') {
    const titleItem = movable.find((i) => i.type === 'text') || null;
    const rest = titleItem ? movable.filter((i) => i.id !== titleItem.id) : movable;
    let startY = marginY;

    if (titleItem) {
      const titleFit: Partial<{ width: number; height: number; fontSize?: number }> = autoFitSizes
        ? fitItemToBox(titleItem, usableW * 0.85, 86, false)
        : {};
      const h = titleFit.height ?? titleItem.height;
      applyUpdate(titleItem, {
        ...titleFit,
        x: Math.round(paper.widthPx / 2),
        y: Math.round(marginY + h / 2 + 6),
        rotation: -2,
      });
      startY = marginY + h + 28;
    }

    layoutBalancedGrid(
      rest,
      marginX,
      startY,
      usableW,
      Math.max(120, paper.heightPx - startY - marginY),
      { staggered: true, playfulTilts: true }
    );
  } else if (presetId === 'showcase-hero') {
    const titleItem = movable.find((i) => i.type === 'text') || null;
    const nonText = movable.filter((i) => i.id !== titleItem?.id);
    const hero =
      [...nonText].sort((a, b) => b.width * b.height - a.width * a.height)[0] || movable[0];
    const satellites = movable.filter((i) => i.id !== hero.id && i.id !== titleItem?.id);

    let topLimit = marginY;
    if (titleItem && titleItem.id !== hero.id) {
      const titleFit: Partial<{ width: number; height: number; fontSize?: number }> = autoFitSizes
        ? fitItemToBox(titleItem, usableW * 0.84, 82, false)
        : {};
      const h = titleFit.height ?? titleItem.height;
      applyUpdate(titleItem, {
        ...titleFit,
        x: Math.round(paper.widthPx / 2),
        y: Math.round(marginY + h / 2 + 4),
        rotation: 0,
      });
      topLimit = marginY + h + 26;
    }

    const regionH = paper.heightPx - topLimit - marginY;
    const centerX = paper.widthPx / 2;
    const centerY = topLimit + regionH / 2;

    // Place hero centered
    const heroMax = Math.min(usableW * 0.48, regionH * 0.42);
    const heroFit = autoFitSizes ? fitItemToBox(hero, heroMax, heroMax, true) : {};
    applyUpdate(hero, {
      ...heroFit,
      x: Math.round(centerX),
      y: Math.round(centerY),
      rotation: 0,
    });

    // Place satellites evenly around an ellipse
    if (satellites.length > 0) {
      const rx = usableW * 0.36;
      const ry = regionH * 0.37;
      const satMax = Math.min(usableW * 0.3, regionH * 0.28, 165);
      satellites.forEach((sat, idx) => {
        const angle = (idx / satellites.length) * Math.PI * 2 - Math.PI / 2;
        const satFit = autoFitSizes ? fitItemToBox(sat, satMax, satMax, false) : {};
        applyUpdate(sat, {
          ...satFit,
          x: Math.round(centerX + Math.cos(angle) * rx),
          y: Math.round(centerY + Math.sin(angle) * ry),
          rotation: Math.round(Math.sin(angle) * 6),
        });
      });
    }
  } else if (presetId === 'columns-planner') {
    const cols = paper.widthPx >= 760 ? 3 : 2;
    layoutBalancedGrid(movable, marginX, marginY, usableW, usableH, {
      colsOverride: cols,
      resetRotation: true,
    });
  }

  return sheet.items.map((item) => {
    const patch = updates.get(item.id);
    return patch ? ({ ...item, ...patch } as StickerItem) : item;
  });
}

export function autoArrangeSheetItems(sheet: StickerSheet): StickerItem[] {
  return arrangeSheetItems(sheet, 'grid-uniform', true);
}

/**
 * Sets every visible, unlocked sticker to the exact same standardized size
 * (based on longest dimension, preserving original aspect ratio).
 */
export function standardizeAllStickersSize(
  sheet: StickerSheet,
  targetSizePx: number,
  includeText = false
): StickerItem[] {
  const clampedTarget = Math.max(48, Math.min(380, Math.round(targetSizePx)));
  return sheet.items.map((item) => {
    if (!item.visible || item.locked) return item;
    if (item.type === 'text' && !includeText) return item;

    const currentMax = Math.max(1, item.width, item.height);
    const ratio = clampedTarget / currentMax;
    const nextW = Math.max(36, Math.round(item.width * ratio));
    const nextH = Math.max(28, Math.round(item.height * ratio));

    if (item.type === 'text') {
      return {
        ...item,
        width: nextW,
        height: nextH,
        fontSize: Math.max(12, Math.min(96, Math.round(item.fontSize * ratio))),
      };
    }
    return {
      ...item,
      width: nextW,
      height: nextH,
    };
  });
}

/**
 * Proportionally scales all visible, unlocked stickers together (e.g. +10% / -10%).
 */
export function scaleAllStickersByFactor(
  sheet: StickerSheet,
  factor: number,
  includeText = false
): StickerItem[] {
  return sheet.items.map((item) => {
    if (!item.visible || item.locked) return item;
    if (item.type === 'text' && !includeText) return item;

    const nextW = Math.max(36, Math.min(460, Math.round(item.width * factor)));
    const nextH = Math.max(28, Math.min(460, Math.round(item.height * factor)));
    const actualRatio = nextH / Math.max(1, item.height);

    if (item.type === 'text') {
      return {
        ...item,
        width: nextW,
        height: nextH,
        fontSize: Math.max(12, Math.min(96, Math.round(item.fontSize * actualRatio))),
      };
    }
    return {
      ...item,
      width: nextW,
      height: nextH,
    };
  });
}


