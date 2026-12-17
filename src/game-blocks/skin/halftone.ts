import { useEffect, useState } from 'react';

/**
 * Halftone cut-out of a headshot, computed in the browser for the poster look.
 *
 * 1. Key out the studio background: flood fill from the top and side edges,
 *    pure white only (a tinted white shirt stays).
 * 2. Greyscale with auto levels over the kept pixels.
 * 3. Ink dots on a 45 degree lattice, radius from darkness, over paper, then
 *    clipped to the feathered silhouette.
 *
 * Resolves `null` when the image cannot be read (no CORS, a broken URL, a
 * photo with no background to key out), so the poster falls back to the crest
 * or the editorial look. The poster prefers the halftone content-service
 * pre-renders next to the headshot (an ML cut-out, no halo, no lost white
 * shirts); this is the fallback for players it has not reached yet.
 */
export interface HalftoneOptions {
  /** Canvas pixels per source pixel. Raised to reach `targetPx`. */
  scale?: number;
  /** Dot pitch in canvas pixels at scale 4; scales with the canvas. */
  pitch?: number;
  /**
   * The device pixels the cut-out is drawn at (CSS size times
   * devicePixelRatio). A 150 px headshot at scale 4 is a 600 px canvas, which
   * a phone at 3x stretches to 918 px and softens every dot; the canvas is
   * drawn at this size instead, with the same number of dots.
   */
  targetPx?: number;
  ink: string;
  paper: string;
  gamma?: number;
  /**
   * `photo` weighs tone by luminance. `flat` is for crests, which are flat
   * colour: the darkest channel weighs in, so City blue and Villa claret
   * print as dots rather than paper.
   */
  tone?: 'photo' | 'flat';
  /**
   * Dots across the image. Set, it replaces `pitch`, so a crest keeps the
   * same dot count at any canvas size (about one dot per 2px drawn).
   */
  dots?: number;
}

/** Share of the image that must key out as background for a usable cut-out. */
const MIN_BACKGROUND = 0.08;

export function halftone(src: string, opts: HalftoneOptions): Promise<string | null> {
  const { scale = 4, pitch = 5, ink, paper, gamma = 0.75, targetPx = 0, tone = 'photo' } = opts;
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const s = canvasScale(img.naturalWidth, scale, targetPx);
        const p = opts.dots ? (img.naturalWidth * s) / opts.dots : (pitch * s) / 4;
        resolve(draw(img, { scale: s, pitch: p, ink, paper, gamma, targetPx, tone, dots: 0 }));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Canvas pixels per source pixel: `scale`, or enough to cover `targetPx`,
 * capped so a large source never asks for a canvas over 2048 px.
 */
export function canvasScale(width: number, scale: number, targetPx: number): number {
  if (!width) return scale;
  const want = Math.max(scale, Math.ceil(targetPx / width));
  return Math.max(1, Math.min(want, Math.floor(2048 / width) || 1));
}

function draw(img: HTMLImageElement, o: Required<HalftoneOptions>): string | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return null;
  x.drawImage(img, 0, 0);
  // Throws on a tainted canvas (no CORS): caught by the caller.
  const d = x.getImageData(0, 0, w, h).data;
  const bg = new Uint8Array(w * h);
  const isBg = (i: number) => {
    const r = d[i * 4];
    const g = d[i * 4 + 1];
    const b = d[i * 4 + 2];
    const a = d[i * 4 + 3];
    if (a < 20) return true;
    const mn = Math.min(r, g, b);
    const mx = Math.max(r, g, b);
    return mn >= 247 && mx - mn < 8;
  };
  const stack: number[] = [];
  for (let px = 0; px < w; px++) stack.push(px);
  for (let py = 0; py < h; py++) stack.push(py * w, py * w + w - 1);
  let keyed = 0;
  while (stack.length) {
    const i = stack.pop()!;
    if (bg[i] || !isBg(i)) continue;
    bg[i] = 1;
    keyed++;
    const px = i % w;
    const py = (i / w) | 0;
    if (px > 0) stack.push(i - 1);
    if (px < w - 1) stack.push(i + 1);
    if (py > 0) stack.push(i - w);
    if (py < h - 1) stack.push(i + w);
  }
  // A crest is all subject: no background share is asked of it.
  if (o.tone === 'photo' && keyed / (w * h) < MIN_BACKGROUND) return null;

  const L = new Float32Array(w * h);
  const hist: number[] = [];
  for (let i = 0; i < w * h; i++) {
    const luma = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
    const l =
      o.tone === 'flat'
        ? 0.45 * luma + 0.55 * Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])
        : luma;
    L[i] = l;
    if (!bg[i]) hist.push(l);
  }
  hist.sort((a, b) => a - b);
  const lo = hist[Math.floor(hist.length * 0.03)] ?? 0;
  const hi = hist[Math.floor(hist.length * 0.985)] ?? 255;
  const span = Math.max(1, hi - lo);
  const level = (l: number) => Math.min(1, Math.max(0, (l - lo) / span)) ** o.gamma;
  const sample = (sx: number, sy: number) => {
    const ix = Math.min(w - 1, Math.max(0, Math.round(sx)));
    const iy = Math.min(h - 1, Math.max(0, Math.round(sy)));
    return level(L[iy * w + ix]);
  };

  const m = document.createElement('canvas');
  m.width = w;
  m.height = h;
  const mx = m.getContext('2d');
  if (!mx) return null;
  const md = mx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) md.data[i * 4 + 3] = bg[i] ? 0 : 255;
  mx.putImageData(md, 0, 0);

  const W = w * o.scale;
  const H = h * o.scale;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ox = out.getContext('2d');
  if (!ox) return null;
  ox.fillStyle = o.paper;
  ox.fillRect(0, 0, W, H);
  ox.fillStyle = o.ink;
  const cos = Math.SQRT1_2;
  const sin = Math.SQRT1_2;
  const R = Math.hypot(W, H);
  for (let u = -R; u < R; u += o.pitch) {
    for (let v = -R; v < R; v += o.pitch) {
      const px = W / 2 + u * cos - v * sin;
      const py = H / 2 + u * sin + v * cos;
      if (px < -o.pitch || py < -o.pitch || px > W + o.pitch || py > H + o.pitch) continue;
      const dark = 1 - sample(px / o.scale, py / o.scale);
      const r = (o.pitch / 2) * Math.sqrt(dark) * 1.12;
      if (r < 0.35) continue;
      ox.beginPath();
      ox.arc(px, py, r, 0, Math.PI * 2);
      ox.fill();
    }
  }
  ox.globalCompositeOperation = 'destination-in';
  ox.imageSmoothingEnabled = true;
  ox.filter = `blur(${(1.2 * o.scale) / 4}px)`;
  ox.drawImage(m, 0, 0, W, H);
  return out.toDataURL('image/png');
}

/**
 * The cut-out for `src`. `status` is `working` while it computes, `ready` with
 * a data URL, or `none` when there is no photo or it cannot be used.
 */
export function useHalftone(
  src: string | undefined,
  opts: HalftoneOptions
): { status: 'working' | 'ready' | 'none'; url: string | null } {
  const [state, setState] = useState<{
    for: string | undefined;
    url: string | null;
    done: boolean;
  }>({ for: undefined, url: null, done: false });
  const { scale, pitch, ink, paper, gamma, targetPx, tone, dots } = opts;
  useEffect(() => {
    if (!src) return;
    let live = true;
    void halftone(src, { scale, pitch, ink, paper, gamma, targetPx, tone, dots }).then((u) => {
      if (live) setState({ for: src, url: u, done: true });
    });
    return () => {
      live = false;
    };
  }, [src, scale, pitch, ink, paper, gamma, targetPx, tone, dots]);
  if (!src) return { status: 'none', url: null };
  if (state.for !== src || !state.done) return { status: 'working', url: null };
  return state.url ? { status: 'ready', url: state.url } : { status: 'none', url: null };
}

/**
 * Whether `src` loads as a CORS image, the way the poster draws it (the saved
 * image needs it untainted). `working` until it settles, `none` with no src.
 * `plain` loads it as an on-screen image would, with no CORS check, for a
 * picture that is only shown (the title picture): an origin the CDN does not
 * allow still shows it.
 */
export function useImageLoads(
  src: string | undefined,
  { plain = false }: { plain?: boolean } = {}
): 'working' | 'ok' | 'none' {
  const [state, setState] = useState<{ for: string | undefined; ok: boolean }>({
    for: undefined,
    ok: false,
  });
  useEffect(() => {
    if (!src || typeof Image === 'undefined') return;
    let live = true;
    const img = new Image();
    if (!plain) img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (live) setState({ for: src, ok: img.naturalWidth > 0 });
    };
    img.onerror = () => {
      if (live) setState({ for: src, ok: false });
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);
  if (!src) return 'none';
  if (state.for !== src) return 'working';
  return state.ok ? 'ok' : 'none';
}

/** What the poster's cut-out position holds. */
export type PosterArt =
  | { status: 'working' }
  | { status: 'ready'; kind: 'halftone'; src: string }
  /** A club's crest, or a match's two (home `src`, away `pairSrc`). */
  | { status: 'ready'; kind: 'crest'; src: string; pairSrc?: string }
  | { status: 'ready'; kind: 'pair'; src: string; pairSrc: string }
  | { status: 'none' };

type Loads = { src: string | undefined; status: 'working' | 'ok' | 'none' };

/**
 * The poster's image, in order: the pre-rendered halftone from the CDN, the
 * halftone cut-out of the headshot computed here, the crest drawn flat in the
 * same position, then nothing, which tells the frame to draw the editorial
 * look instead of an empty poster.
 */
export function pickPosterArt(
  pre: Loads,
  cut: { status: 'working' | 'ready' | 'none'; url: string | null },
  crest: Loads
): PosterArt {
  if (pre.src && pre.status === 'ok') return { status: 'ready', kind: 'halftone', src: pre.src };
  if (pre.src && pre.status === 'working') return { status: 'working' };
  if (cut.status === 'ready' && cut.url) return { status: 'ready', kind: 'halftone', src: cut.url };
  if (cut.status === 'working') return { status: 'working' };
  if (crest.src && crest.status === 'ok') return { status: 'ready', kind: 'crest', src: crest.src };
  if (crest.src && crest.status === 'working') return { status: 'working' };
  return { status: 'none' };
}

/**
 * Two players' poster art: both cut-outs, or nothing. One missing cut-out is
 * never made up with a crest or a raw headshot; the frame then draws the
 * editorial look and a comparison draws its wheel.
 */
export function pickPairArt(first: PosterArt, second: PosterArt): PosterArt {
  if (first.status === 'none' || second.status === 'none') return { status: 'none' };
  if (first.status === 'working' || second.status === 'working') return { status: 'working' };
  if (first.kind !== 'halftone' || second.kind !== 'halftone') return { status: 'none' };
  return { status: 'ready', kind: 'pair', src: first.src, pairSrc: second.src };
}

/**
 * Whether two players can have a poster: each has a pre-rendered halftone or
 * a headshot to cut out. `working` until both settle. Read by a comparison to
 * pick its duel or its wheel before the frame computes any halftone.
 */
export function pairArtStatus(
  first: { pre: 'working' | 'ok' | 'none'; photo: 'working' | 'ok' | 'none' },
  second: { pre: 'working' | 'ok' | 'none'; photo: 'working' | 'ok' | 'none' }
): 'working' | 'ok' | 'none' {
  const one = (p: typeof first) =>
    p.pre === 'ok' ? 'ok' : p.pre === 'working' ? 'working' : p.photo;
  const a = one(first);
  const b = one(second);
  if (a === 'none' || b === 'none') return 'none';
  if (a === 'working' || b === 'working') return 'working';
  return 'ok';
}
