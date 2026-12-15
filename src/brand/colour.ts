/**
 * Percentile colour ramp (profile build, spec §2.7).
 *
 * `ramp(p, target)` maps a percentile (0-100, or `null` for no data) to a hex
 * colour on a continuous curve from a muted base grey up to full strength at
 * the 90th percentile — never further, and never printed as a threshold
 * anywhere the colour itself is shown. The subject ramps to BTL data red
 * (`#eb0000`, the profile ramp's red — distinct from `BTL_RED` on the mark
 * and wordmark, `#E20613`); a comparison player ramps to white.
 *
 * Geometry is taken verbatim from the approved mock
 * (`scratchpad/prof/wheel2.py` — `ramp`/`colour`/`colour_w`), so a percentile
 * painted by this function matches the mock pixel for pixel.
 */

/** Percentile at which the ramp reaches full strength. Never surfaced in copy. */
const FULL_STRENGTH_PERCENTILE = 90;

/** Ramp curve exponent (mock: `** 1.6`). */
const EXPONENT = 1.6;

/** The muted grey every percentile ramps from (mock: `BASE = (58, 54, 54)`). */
const BASE: readonly [number, number, number] = [58, 54, 54];

/** Full-strength colour for the subject (mock: `ramp(p)`, `to=(235, 0, 0)` = `#eb0000`). */
const SUBJECT_TARGET: readonly [number, number, number] = [235, 0, 0];

/** Full-strength colour for a comparison player (mock: `colour_w`, `to=(255, 255, 255)`). */
const COMPARISON_TARGET: readonly [number, number, number] = [255, 255, 255];

function clamp01(n: number): number {
  return Math.min(Math.max(n, 0), 1);
}

function toHex(channel: number): string {
  return Math.round(channel).toString(16).padStart(2, '0');
}

/**
 * Ramp a percentile to its colour. `p` of `null` (no data) renders at the
 * ramp's base grey, same as `p = 0`.
 *
 * `target` picks which full-strength colour the ramp runs to: `'subject'`
 * for the profile's own player (full BTL red at the 90th percentile and
 * above), `'comparison'` for a compared player (full white).
 */
export function ramp(p: number | null, target: 'subject' | 'comparison'): string {
  const to = target === 'subject' ? SUBJECT_TARGET : COMPARISON_TARGET;
  // A non-finite p (NaN, from §3.5's server-side null-as-NaN convention, or
  // from a proto JSON "NaN" string parsed into a number) is treated the same
  // as `null` — the base grey — rather than producing an invalid colour
  // (`#NaNNaNNaN`). `p ?? 0` alone does not catch this: `??` only substitutes
  // on `null`/`undefined`, and `NaN` is neither.
  const safeP = p !== null && Number.isFinite(p) ? p : 0;
  const t = clamp01(safeP / FULL_STRENGTH_PERCENTILE) ** EXPONENT;
  const [r, g, b] = BASE.map((base, i) => base + (to[i] - base) * t);
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Maps a match rating (roughly 0-10) to the subject ramp colour (mock:
 * `rating_colour`, `scratchpad/prof/page2.py:46`): clamps `(r - 6) / 2` to
 * `0..1` and scales it to `0..90` before ramping, so a rating of 6 or below
 * sits at the base grey and 8 or above reaches full BTL red.
 */
export function ratingColour(r: number): string {
  return ramp(clamp01((r - 6) / 2) * FULL_STRENGTH_PERCENTILE, 'subject');
}

/**
 * Rating bands for the Form chart (owner bands, 15 Dec 2026). Lower edge
 * inclusive, best band first: 8.0 and up teal, 7.0 to 7.99 green, 6.0 to 6.99
 * yellow, under 6.0 red. A rating with no value is grey. Every colour is a DS
 * rating token (`--color-rating-top`, `-good`, `-mid`, `-low`).
 */
export const RATING_BANDS = [
  { min: 8, colour: '#00bfb9', name: 'top' },
  { min: 7, colour: '#19bf00', name: 'good' },
  { min: 6, colour: '#d9b800', name: 'mid' },
  { min: -Infinity, colour: '#bf0000', name: 'low' },
] as const;

/** Grey for a match with no rating (DS grey-500). */
export const RATING_BAND_NONE = '#807c7c';

/**
 * Ink on a band's value box: white on every band, as Gab draws it (Figma
 * 3808:9470). White contrast: 6.5:1 on red, 2.5:1 on green, 2.3:1 on teal and
 * 1.9:1 on yellow. Kept as a function so a host can still branch on the rating.
 */
export function ratingBandInk(_rating: number | null | undefined): string {
  return '#ffffff';
}

/**
 * A provider match rating as printed: two decimals, 5.96 to "5.96", 8.2 to
 * "8.20". The band follows the raw value, so what prints never contradicts
 * the colour. Not for fan grades (BTL's own 1 to 10), which are a different
 * scale.
 */
export function formatRating(rating: number | null | undefined): string {
  if (rating === null || rating === undefined || !Number.isFinite(rating)) return '';
  return rating.toFixed(2);
}

/**
 * The band colour for a match rating, from the raw value: 8.0+ teal, 7.0 to
 * 7.99 green, 6.0 to 6.99 yellow, under 6.0 red, anything unrated grey.
 */
export function ratingBandColour(rating: number | null | undefined): string {
  if (rating === null || rating === undefined || !Number.isFinite(rating)) return RATING_BAND_NONE;
  for (const band of RATING_BANDS) if (rating >= band.min) return band.colour;
  return RATING_BAND_NONE;
}
