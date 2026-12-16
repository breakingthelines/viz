// The share card's legibility filter: a tinted scrim over the photograph,
// weighted to where the type sits (the XI column, the title band, the club
// name), as strong as each region needs for white type to read and no
// stronger.
//
// Two halves, split so that nothing reads pixels at view time:
//
// - MEASURE, once, when the author sets the photo (`measureHeroTone`): the
//   photo downsampled to a 20x20 grid of relative luminance, its aspect and its
//   dominant colour. The host stores that `LineupHeroTone` with the card, so a
//   builder preview, a posted Thought and an exported PNG all render from the
//   same numbers. Measured from the local file, so no CORS read of the CDN is
//   ever needed.
// - RENDER, from the stored tone (`lineupShareScrim`): which part of the photo
//   sits under each text region depends on the ratio and the focal point, and
//   both can change after the photo is set, so the grid is cropped here, at
//   render, with the same cover arithmetic CSS `object-fit: cover` uses.

import type { LineupCardFocalPoint } from '#/football/compositions/lineup-card';

/** A photo's tone, measured once when it is set. */
export interface LineupHeroTone {
  /** Relative luminance (0 to 1) per cell, row-major, `cols` x `rows`. */
  luma: number[];
  cols: number;
  rows: number;
  /** The photo's width over its height. */
  aspect: number;
  /** The photo's dominant colour, `#rrggbb`. */
  color: string;
}

export const HERO_TONE_COLS = 20;
export const HERO_TONE_ROWS = 20;

/** One region's share of the scrim. */
export interface LineupShareScrimRegion {
  /** Scrim opacity over the region, 0 to 1. */
  alpha: number;
  /** The region's measured luminance (mean of the photo under it, 0 to 1). */
  mean: number;
  /** How busy the photo is there: the spread of its cells' luminance. */
  spread: number;
}

/** What the card draws over its photo. */
export interface LineupShareScrim {
  /** The scrim colour: the photo's dominant colour, darkened and desaturated. */
  tint: string;
  /** A light darken over the whole photo. */
  overall: number;
  names: LineupShareScrimRegion;
  title: LineupShareScrimRegion;
  top: LineupShareScrimRegion;
  /** Blur behind the XI column, in px at export size; 0 for none. */
  namesBlur: number;
}

/** A rectangle on the card, in px at export size. */
export interface ShareRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// ── Colour arithmetic ────────────────────────────────────────────────────────

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (l: number) => (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055);

/** WCAG relative luminance of an sRGB colour, channels 0 to 255. */
export function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * toLinear(r / 255) + 0.7152 * toLinear(g / 255) + 0.0722 * toLinear(b / 255);
}

/** WCAG contrast ratio between two relative luminances. */
export function contrastRatio(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = Number.parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    const u = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (u < 1 / 6) return p + (q - p) * 6 * u;
    if (u < 1 / 2) return q;
    if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/**
 * The scrim's colour: the photo's dominant colour at 8% lightness and at most
 * 40% saturation, so the scrim reads as part of the picture rather than grey.
 * A photo with no real colour falls back to the kit colour when there is one.
 */
export function scrimTint(dominant: string | undefined, kitColor?: string): string {
  const rgb = hexToRgb(dominant ?? '') ?? [0, 0, 0];
  let [h, s] = rgbToHsl(...rgb);
  if (s < 0.12 && kitColor) {
    const kit = hexToRgb(kitColor);
    if (kit) [h, s] = rgbToHsl(...kit);
  }
  return rgbToHex(...hslToRgb(h, Math.min(0.4, s * 0.6), 0.08));
}

// ── Measuring (browser only, once, when the photo is set) ────────────────────

/**
 * The tone of an image already drawn to RGBA pixels at `w` x `h`: luminance
 * per cell of a `HERO_TONE_COLS` x `HERO_TONE_ROWS` grid, and the dominant
 * colour (the most common saturated hue, averaged; the mean colour when the
 * photo has none).
 */
export function heroToneFromPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  aspect: number
): LineupHeroTone {
  const cols = HERO_TONE_COLS;
  const rows = HERO_TONE_ROWS;
  const sum = new Float64Array(cols * rows);
  const count = new Float64Array(cols * rows);
  const bins = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  let mr = 0;
  let mg = 0;
  let mb = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = data[i]!;
      const g = data[i + 1]!;
      const b = data[i + 2]!;
      const cell =
        Math.min(rows - 1, Math.floor((y / h) * rows)) * cols +
        Math.min(cols - 1, Math.floor((x / w) * cols));
      sum[cell]! += relativeLuminance(r, g, b);
      count[cell]! += 1;
      mr += r;
      mg += g;
      mb += b;
      const [hue, s, l] = rgbToHsl(r, g, b);
      const weight = s * (1 - Math.abs(2 * l - 1));
      if (weight > 0.15) {
        const bin = bins[Math.min(11, Math.floor(hue * 12))]!;
        bin.w += weight;
        bin.r += r * weight;
        bin.g += g * weight;
        bin.b += b * weight;
      }
    }
  }
  const n = w * h || 1;
  const top = bins.reduce((a, b) => (b.w > a.w ? b : a));
  const color =
    top.w > n * 0.02
      ? rgbToHex(top.r / top.w, top.g / top.w, top.b / top.w)
      : rgbToHex(mr / n, mg / n, mb / n);
  const luma = Array.from(sum, (s, i) => Math.round((s / (count[i] || 1)) * 1000) / 1000);
  return { luma, cols, rows, aspect: Math.round(aspect * 1000) / 1000, color };
}

/**
 * Measure a photo's tone from the author's own file (or any same-origin or
 * CORS-readable URL). Returns `null` where the browser cannot read it, and the
 * card then falls back to the scrim a white photo would need.
 */
export async function measureHeroTone(source: Blob | string): Promise<LineupHeroTone | null> {
  try {
    let bitmap: ImageBitmap | HTMLImageElement;
    let iw: number;
    let ih: number;
    if (typeof source === 'string') {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = source;
      await img.decode();
      bitmap = img;
      iw = img.naturalWidth;
      ih = img.naturalHeight;
    } else {
      bitmap = await createImageBitmap(source);
      iw = bitmap.width;
      ih = bitmap.height;
    }
    if (!iw || !ih) return null;
    // 4 px per cell each way is enough to see a cell's light and a hue.
    const w = HERO_TONE_COLS * 4;
    const h = HERO_TONE_ROWS * 4;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    if ('close' in bitmap) bitmap.close();
    return heroToneFromPixels(data, w, h, iw / ih);
  } catch {
    return null;
  }
}

// ── Rendering (pure, from the stored tone) ───────────────────────────────────

/** The photo's cells under a card rectangle, as CSS `object-fit: cover` crops it. */
function cellsUnder(
  tone: LineupHeroTone,
  rect: ShareRect,
  width: number,
  height: number,
  focal: LineupCardFocalPoint
): number[] {
  const cardAspect = width / height;
  const imgW = tone.aspect > cardAspect ? height * tone.aspect : width;
  const imgH = tone.aspect > cardAspect ? height : width / tone.aspect;
  const offX = (width - imgW) * focal.x;
  const offY = (height - imgH) * focal.y;
  const u = (x: number) => Math.min(1, Math.max(0, (x - offX) / imgW));
  const v = (y: number) => Math.min(1, Math.max(0, (y - offY) / imgH));
  const c0 = Math.floor(u(rect.x0) * tone.cols);
  const c1 = Math.min(tone.cols - 1, Math.floor(u(rect.x1) * tone.cols - 1e-9));
  const r0 = Math.floor(v(rect.y0) * tone.rows);
  const r1 = Math.min(tone.rows - 1, Math.floor(v(rect.y1) * tone.rows - 1e-9));
  const out: number[] = [];
  for (let r = r0; r <= Math.max(r0, r1); r++) {
    for (let c = c0; c <= Math.max(c0, c1); c++) out.push(tone.luma[r * tone.cols + c] ?? 1);
  }
  return out;
}

/** White over a background of luminance `l`, darkened by `alpha` of `tint`. */
function scrimmed(l: number, alpha: number, tintL: number): number {
  // Browsers blend in sRGB, so the mix is done on the encoded value.
  const g = toSrgb(l);
  const t = toSrgb(tintL);
  return toLinear((1 - alpha) * g + alpha * t);
}

/**
 * The opacity a scrim of luminance `tintL` needs over a background of
 * luminance `l` for white type to reach `ratio`, held to `max` so the photo
 * stays a photo.
 */
function alphaFor(l: number, tintL: number, ratio: number, max: number): number {
  if (contrastRatio(1, l) >= ratio) return 0;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (contrastRatio(1, scrimmed(l, mid, tintL)) >= ratio) hi = mid;
    else lo = mid;
  }
  return Math.min(max, hi);
}

/** Opacity of the light darken over the whole photo. */
export const SHARE_SCRIM_OVERALL = 0.1;
/** The most any region is darkened. 0.86 still lets a white kit show through. */
export const SHARE_SCRIM_MAX = 0.86;
/** Luminance spread above which the XI column gets a blur behind it. */
export const SHARE_SCRIM_BUSY = 0.09;

function region(cells: number[], tintL: number, ratio: number): LineupShareScrimRegion {
  const mean = cells.reduce((a, b) => a + b, 0) / (cells.length || 1);
  const max = Math.max(...cells);
  const spread = Math.sqrt(cells.reduce((a, b) => a + (b - mean) ** 2, 0) / (cells.length || 1));
  // Type crosses the brightest patch under it, so that is what it must clear.
  const under = scrimmed(max, SHARE_SCRIM_OVERALL, tintL);
  return {
    // Rounded up, so the stored figure never falls short of the ratio.
    alpha: Math.ceil(alphaFor(under, tintL, ratio, SHARE_SCRIM_MAX) * 1000) / 1000,
    mean: Math.round(mean * 1000) / 1000,
    spread: Math.round(spread * 1000) / 1000,
  };
}

/**
 * The scrim for one card. With no tone (a photo set before tones were
 * measured, or one the browser could not read) every region is treated as
 * white, the strongest case, so the type always reads.
 */
export function lineupShareScrim({
  tone,
  width,
  height,
  focal,
  regions,
  kitColor,
}: {
  tone?: LineupHeroTone;
  width: number;
  height: number;
  focal?: LineupCardFocalPoint;
  regions: { names: ShareRect; title: ShareRect; top: ShareRect };
  kitColor?: string;
}): LineupShareScrim {
  const tint = tone ? scrimTint(tone.color, kitColor) : '#000000';
  const tintL = relativeLuminance(...(hexToRgb(tint) ?? [0, 0, 0]));
  const f = { x: focal?.x ?? 0.5, y: focal?.y ?? 0.5 };
  const under = (rect: ShareRect) => (tone ? cellsUnder(tone, rect, width, height, f) : [1]);
  const names = region(under(regions.names), tintL, 4.5);
  // The title is large type (WCAG: 3:1), the club name small (4.5:1).
  const title = region(under(regions.title), tintL, 3);
  const top = region(under(regions.top), tintL, 4.5);
  const k = Math.min(width, height) / 1000;
  return {
    tint,
    overall: SHARE_SCRIM_OVERALL,
    names,
    title,
    top,
    namesBlur: names.spread > SHARE_SCRIM_BUSY ? Math.round(6 * k) : 0,
  };
}

/** `#rrggbb` at an opacity, for gradients. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex) ?? [0, 0, 0];
  return `rgba(${r},${g},${b},${Math.round(alpha * 1000) / 1000})`;
}
