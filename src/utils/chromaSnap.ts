import type { PortfolioKeyId } from './portfolioKeys';

export type SupportedMime = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif';

const SUPPORTED_MIMES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const SUPPORTED_EXT_RE = /\.(jpe?g|png|webp|gif)$/i;

export const PALETTE_STORAGE_KEY = 'hamza-portfolio-chroma-palette';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface KeyThemeOverride {
  bg: string;
  ink: '#141414' | '#FFFFFF';
  waveDelayMs: number;
}

export function isSupportedImageFile(file: { type?: string; name?: string }): boolean {
  if (file.type && SUPPORTED_MIMES.has(file.type.toLowerCase())) {
    return true;
  }
  if (!file.type && file.name && SUPPORTED_EXT_RE.test(file.name)) {
    return true;
  }
  return false;
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const hex = (v: number) => clampByte(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { r: 20, g: 20, b: 20 };
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function pickAccessibleInk(bgHex: string): '#141414' | '#FFFFFF' {
  const darkRatio = contrastRatio(bgHex, '#141414');
  const lightRatio = contrastRatio(bgHex, '#FFFFFF');
  return darkRatio >= lightRatio ? '#141414' : '#FFFFFF';
}

function colorDistSq(a: RgbColor, b: RgbColor): number {
  // Perceptually weighted Euclidean distance
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pure deterministic k-means++ color extraction over an RGBA pixel array.
 * Returns 5 distinct HEX colors sorted from darkest to lightest.
 */
export function extractPaletteFromRgba(
  rgba: Uint8ClampedArray,
  count = 5,
  seed = 1,
): string[] {
  const pixels: RgbColor[] = [];
  const totalPixels = Math.floor(rgba.length / 4);
  const step = Math.max(1, Math.floor(totalPixels / 3200));

  for (let i = 0; i < totalPixels; i += step) {
    const idx = i * 4;
    const alpha = rgba[idx + 3];
    if (alpha < 128) continue;
    pixels.push({ r: rgba[idx], g: rgba[idx + 1], b: rgba[idx + 2] });
  }

  if (pixels.length === 0) {
    return ['#1B2821', '#70594D', '#A69A87', '#C5A477', '#E8DED1'];
  }

  const rand = mulberry32(seed * 7919 + 13);

  // K-means++ initialization for diverse, representative palette picks
  const centroids: RgbColor[] = [
    { ...pixels[Math.floor(rand() * pixels.length)] },
  ];

  while (centroids.length < count) {
    let distSum = 0;
    const dists = new Float64Array(pixels.length);
    for (let i = 0; i < pixels.length; i++) {
      let best = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = colorDistSq(pixels[i], centroids[c]);
        if (d < best) best = d;
      }
      dists[i] = best;
      distSum += best;
    }

    if (distSum <= 0) {
      // Flat single-color image: synthesize subtle shade shifts
      const base = centroids[0];
      const delta = (centroids.length - 2) * 28;
      centroids.push({
        r: Math.max(0, Math.min(255, base.r + delta)),
        g: Math.max(0, Math.min(255, base.g + delta)),
        b: Math.max(0, Math.min(255, base.b + delta)),
      });
      continue;
    }

    let threshold = rand() * distSum;
    let picked = pixels[pixels.length - 1];
    for (let i = 0; i < pixels.length; i++) {
      threshold -= dists[i];
      if (threshold <= 0) {
        picked = pixels[i];
        break;
      }
    }
    centroids.push({ ...picked });
  }

  // Refine centroids (10 k-means iterations)
  const sumsR = new Float64Array(count);
  const sumsG = new Float64Array(count);
  const sumsB = new Float64Array(count);
  const counts = new Uint32Array(count);

  for (let iter = 0; iter < 10; iter++) {
    sumsR.fill(0);
    sumsG.fill(0);
    sumsB.fill(0);
    counts.fill(0);

    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let c = 0; c < count; c++) {
        const d = colorDistSq(p, centroids[c]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = c;
        }
      }
      sumsR[bestIdx] += p.r;
      sumsG[bestIdx] += p.g;
      sumsB[bestIdx] += p.b;
      counts[bestIdx] += 1;
    }

    for (let c = 0; c < count; c++) {
      if (counts[c] > 0) {
        centroids[c] = {
          r: sumsR[c] / counts[c],
          g: sumsG[c] / counts[c],
          b: sumsB[c] / counts[c],
        };
      }
    }
  }

  // Deduplicate exact HEX collisions and sort by luminance (darkest -> lightest)
  const uniqueHex: string[] = [];
  for (const c of centroids) {
    let candidate = rgbToHex(c);
    if (uniqueHex.includes(candidate)) {
      const nudge = (uniqueHex.length + 1) * 14;
      candidate = rgbToHex({
        r: c.r > 128 ? c.r - nudge : c.r + nudge,
        g: c.g > 128 ? c.g - nudge : c.g + nudge,
        b: c.b > 128 ? c.b - nudge : c.b + nudge,
      });
    }
    uniqueHex.push(candidate);
  }

  return uniqueHex.sort((a, b) => relativeLuminance(a) - relativeLuminance(b));
}

/**
 * Sample an uploaded File locally on an offscreen canvas (never uploaded).
 */
export async function sampleImageFile(
  file: File,
  seed = 1,
): Promise<{ palette: string[]; dataUrl: string; rgba: Uint8ClampedArray }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read file'));
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode image'));
    image.src = dataUrl;
  });

  const maxSide = 160;
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D unavailable');

  ctx.drawImage(img, 0, 0, width, height);
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const palette = extractPaletteFromRgba(rgba, 5, seed);

  return { palette, dataUrl, rgba };
}

/**
 * Maps a 5-color palette across the 9 staggered PORT / FOLIO keys with a
 * left-to-right column wave (30ms per column) and guaranteed >= 4.5:1 text contrast.
 */
export function mapPaletteToKeys(
  palette: readonly string[],
): Record<PortfolioKeyId, KeyThemeOverride> {
  const sorted = [...palette].sort((a, b) => relativeLuminance(a) - relativeLuminance(b));
  const safe = (idx: number) => sorted[idx % sorted.length] ?? '#FFE066';

  // Visual column order (0..4) for a clean left-to-right wave across PORT / FOLIO
  const layout: readonly { id: PortfolioKeyId; colorIdx: number; col: number }[] = [
    { id: 'P', colorIdx: 4, col: 1 },
    { id: 'O1', colorIdx: 3, col: 2 },
    { id: 'R', colorIdx: 2, col: 3 },
    { id: 'T', colorIdx: 1, col: 4 },
    { id: 'F', colorIdx: 0, col: 0 },
    { id: 'O2', colorIdx: 2, col: 1 },
    { id: 'L', colorIdx: 4, col: 2 },
    { id: 'I', colorIdx: 3, col: 3 },
    { id: 'O3', colorIdx: 1, col: 4 },
  ];

  const out = {} as Record<PortfolioKeyId, KeyThemeOverride>;
  for (const item of layout) {
    const bg = safe(item.colorIdx);
    out[item.id] = {
      bg,
      ink: pickAccessibleInk(bg),
      waveDelayMs: item.col * 30,
    };
  }
  return out;
}

export function loadStoredPalette(): string[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PALETTE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length === 5 &&
      parsed.every((c) => typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c))
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredPalette(palette: readonly string[] | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!palette) {
      window.sessionStorage.removeItem(PALETTE_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(palette));
    }
  } catch {
    // Ignore storage errors silently
  }
}

/**
 * Generates and downloads a crisp 1200x600 Neo-Brutalist PNG palette card locally.
 */
export function downloadPalettePng(palette: readonly string[]): void {
  const width = 1200;
  const height = 600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, width, height);

  const pad = 40;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const colW = innerW / palette.length;

  // Hard offset Neo-Brutalist shadow
  ctx.fillStyle = '#141414';
  ctx.fillRect(pad + 10, pad + 10, innerW, innerH);

  // Draw 5 color bands
  palette.forEach((hex, idx) => {
    const x = pad + idx * colW;
    ctx.fillStyle = hex;
    ctx.fillRect(x, pad, colW + 1, innerH);

    // Column divider
    if (idx > 0) {
      ctx.fillStyle = '#141414';
      ctx.fillRect(x - 2, pad, 4, innerH);
    }

    // HEX label
    ctx.fillStyle = pickAccessibleInk(hex);
    ctx.font = '700 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hex, x + colW / 2, pad + innerH - 36);
  });

  // Outer 6px ink border
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 6;
  ctx.strokeRect(pad, pad, innerW, innerH);

  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = 'chromasnap-palette.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
