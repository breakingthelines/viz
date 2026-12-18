import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ramp } from '../brand/colour';
import { MARK_L, MARK_R, MARK_WIDTH } from '../brand/mark';
import {
  HIT_OVERREACH,
  INNER_RADIUS,
  NARROW_LABELS,
  OUTER_RADIUS,
  WHEEL_CX,
  WHEEL_CY,
  WHEEL_LABELS,
  WIDE_LABELS,
  type LabelRing,
  type WheelLabelStyle,
  type WheelSlice,
  layoutLabels,
  layoutTips,
  layoutWheel,
  polar,
  radiusFor,
  viewBoxFor,
  wedgePath,
} from './percentile-wheel-geometry';
import type { StatMetric } from './stat-metric';

export type { MetricState, StatMetric } from './stat-metric';

/**
 * Percentile wheel (spec §4.1, §4.3, §4.4), drawn to the approved mock
 * (`scratchpad/prof/wheel2.py`, `wheel()`, its CSS and JS).
 *
 * One wedge per metric, its length and colour set by the percentile, on a
 * faint full-length track, with a dashed median ring and the BTL mark in the
 * centre. A comparison player draws as an outline wedge per metric, ramping
 * toward white. Pending and locked event metrics draw as dashed outlines with
 * no number.
 *
 * Each label follows the arc outside its wedge, centred on it, and reads left
 * to right in the bottom half too. A thin arc per family (Shooting, Creating
 * and so on, the metrics' `group`) runs outside the labels and carries the
 * family's name.
 *
 * Pure SVG with a scoped stylesheet: the server render is complete, and the
 * phone-width labels, grow-in and reduced-motion handling are CSS, so no
 * effect runs before first paint. Hover, tap and keyboard focus are client
 * state; the readout belongs to the caller through `onFocus`.
 */

export interface PercentileWheelComparison {
  name: string;
  /** The short name the filled style's callout shows ("Rogers"). Defaults to `name`. */
  label?: string;
  /** Where the callout's name for this player links to. */
  href?: string;
  /** Keyed by `StatMetric.key`. */
  percentiles: Record<string, number | null>;
}

export interface PercentileWheelProps {
  metrics: StatMetric[];
  /** Group order around the wheel, clockwise from the top. Every group counts toward the gaps. */
  groupOrder: string[];
  ariaLabel: string;
  comparison?: PercentileWheelComparison | null;
  /**
   * Wheel metric keys to highlight, for example an archetype's
   * `ListArchetypeFits.focus_keys`. These must already be resolved through
   * the registry's `focus_key` (`tkl_padj` and `int_padj` arrive as `tkl`
   * and `int`): a key matches a metric whose `key` or `focusKey` equals it,
   * and an unresolved `tkl_padj` matches nothing on the wheel. When no key
   * matches, nothing dims. Hover, tap and keyboard focus take over while
   * active.
   */
  focusKeys?: string[] | null;
  /**
   * How a comparison draws. `outline` (default) is an outline wedge per
   * metric over the subject's ramped wedges, with the percentile numbers.
   * `filled` is one filled, stepped shape per player (the subject's in BTL
   * red at about 0.45 opacity over the comparison's in off-white at about
   * 0.25, both with a crisp edge), no numbers, and a callout on hover, tap or
   * keyboard focus of a metric with each player's percentile.
   */
  comparisonStyle?: 'outline' | 'filled';
  /** The subject's name for the filled style's callout ("Palmer"), and where it links to. */
  subject?: { label: string; href?: string };
  /** Called with the metric `key` on hover, tap or keyboard focus, and with `null` when it ends. */
  onFocus?: (key: string | null) => void;
  /**
   * Announce the focused metric from the wheel's own polite live region.
   * Pass `false` when the caller's readout is the live region (the Stats
   * panel, spec §4.2), so a screen reader does not hear each move twice.
   */
  announce?: boolean;
  /** `social` is the export card: static, desktop labels, no interaction. */
  variant?: 'web' | 'social';
  /** Grow-in on mount. Always off under reduced motion. */
  animate?: boolean;
  /**
   * Label sizing. `long` draws the desktop sizes, `short` the phone sizes
   * (larger in view box units, since the wheel is drawn smaller), and `auto`
   * switches to the phone sizes at 760 px and below.
   */
  labels?: 'auto' | 'long' | 'short';
  /**
   * The colour the wedges ramp to: `subject` (BTL red, default) or
   * `comparison` (white), for a second player's wheel drawn beside the
   * first. Numbers inside a light wedge turn dark.
   */
  tone?: 'subject' | 'comparison';
  /** Panel colour behind the wheel: the centre disc and the number halos use it. */
  surface?: string;
  /**
   * In-wedge percentile number size, in SVG user units at the wheel's full
   * (desktop/`web`) width. Default 11 (down from 13, ~15% smaller, PF-polish
   * wheel numbers). Desktop renders at 1:1 (the container is always wide
   * enough to show the view box at its native size), so this is also the
   * rendered pixel size there. Weight is always 700; this only scales the
   * digits.
   *
   * The narrow-screen size (`labels="short"`, or `auto` at 760 px and below)
   * follows the same ratio to this prop as `NARROW_TIP_SIZE` keeps to this
   * default, but never drops under `NARROW_TIP_FLOOR`, so a caller cannot
   * shrink the narrow number past legibility by passing a smaller `tipSize`.
   */
  tipSize?: number;
  /**
   * `false` draws the wedges and labels only: no percentile number in or
   * beside each wedge, and no dashed median ring. The season card's wheel
   * shows standing by the wedge alone. Default `true`.
   */
  marks?: boolean;
}

const DEFAULT_TIP_SIZE = 11;
/**
 * Narrow (<=760 px, or `labels="short"`) tip size in SVG user units, for the
 * default tip size above.
 *
 * 0.22.0's curved labels (#93) fit the view box to the label rings
 * (`viewBoxFor`) instead of the old fixed 720-unit frame, shrinking it to
 * about 497 units at the Stats tab's narrowest wheel (390 px phone width).
 * The phone's rendered wheel width did not change (still about 316 px), so
 * every user unit there now draws about 720/497, roughly 1.45x, bigger than
 * before: the old narrow size of 22 drew at about 9.7 px pre-0.22.0 and
 * jumped to about 14 px after, nearly 1.5x the curved label beside it
 * ("those percentiles are too big").
 *
 * 15.5 draws at about 9.6 px on that same phone (15.5 x 316/497): a touch
 * under the old 9.7 px, and still clearly above the curved label's own
 * ~9.5 px there.
 */
const NARROW_TIP_SIZE = 15.5;
/** Ratio the narrow (<=760 px viewport) tip size keeps to the default tip size. */
const NARROW_TIP_RATIO = NARROW_TIP_SIZE / DEFAULT_TIP_SIZE;
/** Narrow tip size never goes below this, so a small `tipSize` cannot shrink it past legibility. */
const NARROW_TIP_FLOOR = NARROW_TIP_SIZE;

/** The narrow-screen (`short`/`auto`<=760px) tip size for a given base `tipSize`. */
function narrowTipSize(tipSize: number): number {
  return Math.max(NARROW_TIP_FLOOR, tipSize * NARROW_TIP_RATIO);
}

const WHITE = '#ffffff';
const LIGHT = '#d9d6d6';
const MUTED = '#a29e9e';
const MARK_RED = '#E20613';
/** The filled style's colours: the subject in BTL red, the comparison in off-white. */
const FILL_SUBJECT = '#eb0000';
const FILL_COMPARISON = '#f5f3f3';
const FILL_SUBJECT_OPACITY = 0.45;
const FILL_COMPARISON_OPACITY = 0.25;
/** From this percentile a white-toned wedge is light enough to need dark numbers. */
const LIGHT_WEDGE = 45;
const TRACK = 'rgba(255,255,255,0.035)';
const DASHED = 'rgba(255,255,255,0.3)';
const MEDIAN = 'rgba(255,255,255,0.28)';
const FAMILY_LINE = 'rgba(255,255,255,0.22)';

/**
 * Focus state (PF-polish, "selected slice isn't nice at all"): hover, tap
 * and keyboard focus used to read as a size jump (no change to the wedge's
 * own geometry, but the comparison outline's stroke-width:2 ramping toward
 * white snapped from 22% opacity to fully visible on top of it) with a
 * harsh dim everywhere else. The fix keeps every wedge's own `d` untouched
 * (no scale, so no layout shift), eases dim/stroke/fill changes over 140ms
 * (within the 120-160ms band), and gives the focused wedge its own thin
 * soft edge distinct from the comparison outline, so the two never read as
 * one thick white ring.
 */
const CSS = `
@keyframes btl-pw-grow{from{transform:scale(0.35);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes btl-pw-tipin{from{opacity:0}to{opacity:1}}
.btl-pw .btl-pw-slc{transform-box:view-box;transform-origin:${WHEEL_CX}px ${WHEEL_CY}px;animation:btl-pw-grow .7s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i)*40ms)}
.btl-pw .btl-pw-slc.btl-pw-solo{stroke:rgba(255,255,255,0);stroke-width:1;stroke-linejoin:round;transition:d .4s cubic-bezier(.2,.8,.2,1),fill .3s,opacity .14s,stroke .14s}
.btl-pw .btl-pw-slc.btl-pw-solo.btl-pw-on{stroke:rgba(255,255,255,0.4)}
.btl-pw .btl-pw-tip{animation:btl-pw-tipin .4s ease-out backwards;animation-delay:calc(var(--i)*40ms + .5s)}
.btl-pw .btl-pw-dm{transition:opacity .14s}
.btl-pw .btl-pw-ovl{fill:none;stroke-width:1.5;stroke-opacity:.9;stroke-linejoin:round;pointer-events:none;transition:d .45s cubic-bezier(.2,.8,.2,1),opacity .14s,stroke-width .14s,stroke-opacity .14s}
.btl-pw .btl-pw-ovl.btl-pw-on{stroke-width:1;stroke-opacity:.8}
.btl-pw.btl-pw-focus .btl-pw-ovl:not(.btl-pw-on){opacity:.4}
.btl-pw.btl-pw-focus .btl-pw-dm:not(.btl-pw-on){opacity:.4}
.btl-pw .btl-pw-lab{transition:fill .14s,opacity .14s}
.btl-pw.btl-pw-focus .btl-pw-lab:not(.btl-pw-on){opacity:.5}
.btl-pw .btl-pw-lab.btl-pw-on{fill:#fff;font-weight:600}
.btl-pw .btl-pw-hit{cursor:pointer}
.btl-pw .btl-pw-fill{stroke-width:1.75;stroke-linejoin:round;pointer-events:none;transition:d .45s cubic-bezier(.2,.8,.2,1)}
.btl-pw .btl-pw-band{fill:rgba(255,255,255,.09);pointer-events:none}
.btl-pw.btl-pw-filled .btl-pw-lab.btl-pw-on{font-weight:700}
.btl-pw .btl-pw-callout{position:absolute;z-index:5;box-sizing:border-box;min-width:150px;padding:10px 12px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:#1f1f1f;box-shadow:0 6px 20px rgba(0,0,0,.5);font:400 13px/1.4 Inter,sans-serif;font-variant-numeric:tabular-nums;color:#fff;white-space:nowrap}
.btl-pw .btl-pw-callout-name{margin-bottom:6px;font-weight:600}
.btl-pw .btl-pw-callout-row{font-weight:600}
.btl-pw .btl-pw-callout-row+.btl-pw-callout-row{margin-top:2px}
.btl-pw .btl-pw-callout a{color:inherit;text-decoration:none}
.btl-pw .btl-pw-callout a:hover,.btl-pw .btl-pw-callout a:focus-visible{color:#ff4a4a}
.btl-pw .btl-pw-callout a:focus-visible{outline:1px solid rgba(255,255,255,.6);outline-offset:2px;border-radius:2px}
.btl-pw.btl-pw-auto .btl-pw-n{display:none}
@media (max-width:760px){
.btl-pw.btl-pw-auto .btl-pw-fill{stroke-width:2}
.btl-pw.btl-pw-auto .btl-pw-w{display:none}
.btl-pw.btl-pw-auto .btl-pw-n{display:inline}
}
.btl-pw.btl-pw-static .btl-pw-slc,.btl-pw.btl-pw-static .btl-pw-tip{animation:none}
.btl-pw:focus{outline:none}
.btl-pw:focus-visible{outline:2px solid rgba(255,255,255,0.55);outline-offset:3px;border-radius:6px}
@media (prefers-reduced-motion:reduce){
.btl-pw .btl-pw-slc,.btl-pw .btl-pw-tip{animation:none!important}
.btl-pw .btl-pw-slc.btl-pw-solo,.btl-pw .btl-pw-ovl,.btl-pw .btl-pw-fill,.btl-pw .btl-pw-dm,.btl-pw .btl-pw-lab{transition:none}
}
`;

const SR_ONLY = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

export function ordinal(n: number): string {
  const r100 = n % 100;
  const suffix =
    r100 >= 10 && r100 <= 20 ? 'th' : (({ 1: 'st', 2: 'nd', 3: 'rd' } as const)[n % 10] ?? 'th');
  return `${n}${suffix}`;
}

/** Whether an event's related target is a node inside `el` (it can be null, or not a node at all). */
function within(el: Element | null, target: EventTarget | null): boolean {
  return !!el && target instanceof Node && el.contains(target);
}

/** "41st percentile". */
export function percentileText(percentile: number): string {
  return `${ordinal(Math.round(percentile))} percentile`;
}

/** "Palmer, 41st percentile": one line of the filled style's callout. */
export function percentileLine(name: string, percentile: number): string {
  return `${name}, ${percentileText(percentile)}`;
}

/** Where the callout goes: beside its anchor, inside a box of `box`, `edge` from its sides. */
export function placeCallout(
  anchor: { x: number; y: number },
  size: { w: number; h: number },
  box: { w: number; h: number },
  edge = 4,
  gap = 4
): { left: number; top: number } {
  let left = anchor.x + gap;
  if (left + size.w > box.w - edge) left = anchor.x - size.w - gap;
  let top = anchor.y + gap;
  if (top + size.h > box.h - edge) top = anchor.y - size.h - gap;
  const clamp = (v: number, hi: number) => Math.max(edge, Math.min(hi, v));
  return {
    left: clamp(left, box.w - size.w - edge),
    top: clamp(top, box.h - size.h - edge),
  };
}

/**
 * The stepped outline of one player's percentiles: each metric's arc at its
 * radius, a radial step between neighbours, and the gaps between slices
 * crossed at the next metric's radius, so family gaps and slice groups stay
 * where the wedges put them. Missing values sit on the floor.
 */
export function steppedShape(slices: WheelSlice[], radii: number[]): string {
  const n = slices.length;
  if (n === 0) return '';
  const f = (v: number) => v.toFixed(1);
  const at = (r: number, a: number) => {
    const [x, y] = polar(r, a);
    return `${f(x)},${f(y)}`;
  };
  const arc = (r: number, a: number) => `A${f(r)},${f(r)} 0 0 1 ${at(r, a)}`;
  let d = `M${at(radii[0], slices[0].a0)}`;
  for (let i = 0; i < n; i++) {
    const s = slices[i];
    const next = slices[(i + 1) % n];
    const r = radii[i];
    const rn = radii[(i + 1) % n];
    d += `${arc(r, s.a1)}L${at(rn, s.a1)}${arc(rn, i === n - 1 ? next.a0 + 360 : next.a0)}`;
  }
  return `${d}Z`;
}

function hasValue(m: StatMetric): m is StatMetric & { percentile: number } {
  return m.state === 'value' && m.percentile !== null && Number.isFinite(m.percentile);
}

function isEvent(m: StatMetric): boolean {
  return m.state === 'pending' || m.state === 'locked';
}

function cmpPercentile(
  comparison: PercentileWheelComparison | null | undefined,
  key: string
): number | null {
  const p = comparison?.percentiles[key];
  return p !== null && p !== undefined && Number.isFinite(p) ? Math.round(p) : null;
}

/** A value as the readout shows it: two decimals per 90, a whole number with % for a rate. */
function formatMetricValue(v: number, unit: StatMetric['unit']): string {
  return unit === 'percent' ? `${Math.round(v)}%` : v.toFixed(2);
}

const finite = (v: number | null): v is number => v !== null && Number.isFinite(v);

function describe(m: StatMetric, comparison: PercentileWheelComparison | null | undefined): string {
  if (isEvent(m)) return `${m.label}, event data`;
  let text = m.label;
  if (hasValue(m)) {
    if (finite(m.value)) text += `, ${formatMetricValue(m.value, m.unit)}`;
    text += `, ${ordinal(Math.round(m.percentile))} percentile`;
    if (finite(m.median)) text += `, median ${formatMetricValue(m.median, m.unit)}`;
  } else {
    text += ', no data';
  }
  const c = cmpPercentile(comparison, m.key);
  if (comparison && c !== null) text += `; ${comparison.name}, ${ordinal(c)}`;
  return text;
}

/** One set of labels and numbers: `w` for desktop sizes, `n` for phone sizes. */
interface Layer {
  id: 'w' | 'n';
  ring: LabelRing;
  tipSize: number;
  tips: (ReturnType<typeof layoutTips>[number] & { index: number })[];
}

function layer(
  id: Layer['id'],
  slices: WheelSlice[],
  style: WheelLabelStyle,
  tipSize: number
): Layer {
  const index = new Map(slices.map((s) => [s.metric.key, s.index]));
  return {
    id,
    ring: layoutLabels(slices, style),
    tipSize,
    tips: layoutTips(slices, tipSize).map((t) => ({
      ...t,
      index: index.get(t.key) ?? 0,
    })),
  };
}

export function PercentileWheel({
  metrics,
  groupOrder,
  ariaLabel,
  comparison = null,
  focusKeys = null,
  onFocus,
  variant = 'web',
  animate = true,
  labels = 'auto',
  surface = '#151515',
  announce = true,
  tipSize = DEFAULT_TIP_SIZE,
  marks = true,
  tone = 'subject',
  comparisonStyle = 'outline',
  subject,
}: PercentileWheelProps) {
  const interactive = variant === 'web';
  const filled = comparison !== null && comparisonStyle === 'filled';
  const mode = variant === 'social' ? 'long' : labels;
  const slices = useMemo(() => layoutWheel(metrics, groupOrder), [metrics, groupOrder]);
  // The desktop labels, the phone labels, or both for `auto` (CSS picks one).
  const layers = useMemo(() => {
    const out: Layer[] = [];
    if (mode !== 'short') out.push(layer('w', slices, WIDE_LABELS, tipSize));
    if (mode !== 'long') out.push(layer('n', slices, NARROW_LABELS, narrowTipSize(tipSize)));
    return out;
  }, [mode, slices, tipSize]);
  const viewBox = viewBoxFor(layers.map((l) => l.ring));
  const uid = useId();
  const [active, setActive] = useState<string | null>(null);
  const [liveText, setLiveText] = useState('');
  const lastPointer = useRef<string>('mouse');
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  // Where the filled style's callout is anchored, in pixels inside the wheel.
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);

  const activate = useCallback(
    (key: string | null) => {
      setActive(key);
      if (key === null) setAnchor(null);
      onFocus?.(key);
    },
    [onFocus]
  );

  // A pointer or tap: the point it landed on, inside the wheel.
  const anchorAt = (e: { clientX: number; clientY: number }) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (box) setAnchor({ x: e.clientX - box.left, y: e.clientY - box.top });
  };
  // Keyboard focus: the middle of the metric's sector.
  const anchorOn = (s: WheelSlice) => {
    const svgEl = svgRef.current;
    const box = rootRef.current?.getBoundingClientRect();
    if (!svgEl || !box) return;
    const sr = svgEl.getBoundingClientRect();
    const vb = svgEl.viewBox.baseVal;
    if (!vb.width) return;
    const k = sr.width / vb.width;
    const [px, py] = polar((INNER_RADIUS + OUTER_RADIUS) / 2, s.am);
    setAnchor({
      x: (px - vb.x) * k + sr.left - box.left,
      y: (py - vb.y) * k + sr.top - box.top,
    });
  };

  // The callout sits beside its anchor and stays inside the wheel.
  useLayoutEffect(() => {
    const el = calloutRef.current;
    const root = rootRef.current;
    if (!el || !root || !anchor) return;
    const { left, top } = placeCallout(
      anchor,
      { w: el.offsetWidth, h: el.offsetHeight },
      { w: root.clientWidth, h: root.clientHeight }
    );
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [anchor, active]);

  // A tap outside the wheel puts the callout away (a phone has no pointer-leave).
  useEffect(() => {
    if (!filled || !active) return;
    const away = (e: Event) => {
      if (!rootRef.current?.contains(e.target as Node)) activate(null);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [filled, active, activate]);

  // Hover, tap or keyboard focus wins over the caller's focus (an archetype
  // pinned in the list); when it ends, the caller's focus shows again.
  const onKeys = useMemo(() => {
    if (active) return new Set([active]);
    if (!focusKeys || focusKeys.length === 0) return null;
    const wanted = new Set(focusKeys);
    const lit = new Set(
      metrics.filter((m) => wanted.has(m.key) || wanted.has(m.focusKey ?? m.key)).map((m) => m.key)
    );
    // Keys that are all off the wheel (an archetype built on event metrics
    // this league lacks, say) must not dim every wedge.
    return lit.size > 0 ? lit : null;
  }, [active, focusKeys, metrics]);
  const on = (key: string) => (onKeys?.has(key) ? ' btl-pw-on' : '');

  const order = slices.map((s) => s.metric);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || order.length === 0) return;
    const at = active ? order.findIndex((m) => m.key === active) : -1;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (at + 1) % order.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = at <= 0 ? order.length - 1 : at - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = order.length - 1;
    else if (e.key === 'Escape' && active) {
      e.preventDefault();
      activate(null);
      setLiveText('');
      return;
    }
    if (next === null) return;
    e.preventDefault();
    const m = order[next];
    activate(m.key);
    if (filled) anchorOn(slices[next]);
    setLiveText(describe(m, comparison));
  };

  const onHitEnter = (key: string) => (e: PointerEvent<SVGPathElement>) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === 'mouse') {
      activate(key);
      if (filled) anchorAt(e);
    }
  };
  const onHitClick = (key: string) => (e: MouseEvent<SVGPathElement>) => {
    // A second tap on the same wedge clears it; a mouse click keeps it.
    if (lastPointer.current !== 'mouse' && active === key) activate(null);
    else {
      activate(key);
      if (filled) anchorAt(e);
    }
  };
  const onLeave = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType !== 'mouse' || !active) return;
    // Into the callout (to follow a name): it stays.
    if (within(calloutRef.current, e.relatedTarget)) return;
    activate(null);
  };

  const rootClass = [
    'btl-pw',
    `btl-pw-${mode}`,
    onKeys ? 'btl-pw-focus' : '',
    filled ? 'btl-pw-filled' : '',
    animate && variant === 'web' ? '' : 'btl-pw-static',
  ]
    .filter(Boolean)
    .join(' ');

  const markScale = 30 / MARK_WIDTH;

  const svg = (
    <svg
      ref={svgRef}
      viewBox={viewBox.map((v) => v.toFixed(1)).join(' ')}
      role={interactive ? undefined : 'img'}
      aria-label={interactive ? undefined : ariaLabel}
      aria-hidden={interactive ? true : undefined}
      focusable="false"
      onPointerLeave={interactive ? onLeave : undefined}
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        fontFamily: 'Inter, sans-serif',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {slices.map((s) => (
        <path
          key={`t-${s.metric.key}`}
          d={wedgePath(INNER_RADIUS, OUTER_RADIUS, s.a0, s.a1)}
          fill={TRACK}
        />
      ))}
      {slices.map((s) => {
        const m = s.metric;
        const style = { '--i': s.index } as CSSProperties;
        if (isEvent(m)) {
          return (
            <path
              key={`s-${m.key}`}
              className={`btl-pw-slc btl-pw-dm${on(m.key)}`}
              data-k={m.key}
              data-state={m.state}
              style={style}
              d={wedgePath(INNER_RADIUS, OUTER_RADIUS, s.a0, s.a1)}
              fill="none"
              stroke={DASHED}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          );
        }
        if (filled || !hasValue(m)) return null;
        const p = Math.round(m.percentile);
        return (
          <path
            key={`s-${m.key}`}
            className={`btl-pw-slc btl-pw-solo btl-pw-dm${on(m.key)}`}
            data-k={m.key}
            data-state={m.state}
            style={style}
            d={wedgePath(INNER_RADIUS, radiusFor(p), s.a0, s.a1)}
            fill={ramp(p, tone)}
          />
        );
      })}
      {filled && comparison ? (
        <g data-overlay={comparison.name} data-style="filled">
          {active ? (
            <>
              {slices
                .filter((s) => s.metric.key === active)
                .map((s) => (
                  <path
                    key="band"
                    className="btl-pw-band"
                    d={wedgePath(INNER_RADIUS, OUTER_RADIUS, s.a0 - 0.5, s.a1 + 0.5)}
                  />
                ))}
            </>
          ) : null}
          <path
            className="btl-pw-fill"
            data-who="comparison"
            d={steppedShape(
              slices,
              slices.map((s) => {
                const c = isEvent(s.metric) ? null : cmpPercentile(comparison, s.metric.key);
                return radiusFor(c ?? 0);
              })
            )}
            fill={FILL_COMPARISON}
            fillOpacity={FILL_COMPARISON_OPACITY}
            stroke={FILL_COMPARISON}
          />
          <path
            className="btl-pw-fill"
            data-who="subject"
            d={steppedShape(
              slices,
              slices.map((s) =>
                radiusFor(
                  hasValue(s.metric) && !isEvent(s.metric) ? Math.round(s.metric.percentile) : 0
                )
              )
            )}
            fill={FILL_SUBJECT}
            fillOpacity={FILL_SUBJECT_OPACITY}
            stroke={FILL_SUBJECT}
          />
        </g>
      ) : null}
      <g data-overlay={comparison && !filled ? comparison.name : undefined}>
        {slices
          .filter((s) => !filled && !isEvent(s.metric))
          .map((s) => {
            const c = cmpPercentile(comparison, s.metric.key);
            return (
              <path
                key={`o-${s.metric.key}`}
                className={`btl-pw-ovl${on(s.metric.key)}`}
                data-k={s.metric.key}
                d={wedgePath(
                  INNER_RADIUS,
                  c !== null ? radiusFor(c) : INNER_RADIUS + 0.5,
                  s.a0,
                  s.a1
                )}
                style={{
                  stroke: c !== null ? ramp(c, 'comparison') : 'transparent',
                }}
              />
            );
          })}
      </g>
      {marks ? (
        <circle
          cx={WHEEL_CX}
          cy={WHEEL_CY}
          r={radiusFor(50)}
          fill="none"
          stroke={MEDIAN}
          strokeWidth={1}
          strokeDasharray="2 4"
          pointerEvents="none"
          data-median=""
        />
      ) : null}
      {layers.map((L) => (
        <g key={L.id} className={`btl-pw-${L.id}`}>
          {(marks && !filled ? L.tips : []).map((t) => (
            <text
              key={`n-${t.key}`}
              className={`btl-pw-tip btl-pw-dm${on(t.key)}`}
              data-k={t.key}
              style={{ '--i': t.index } as CSSProperties}
              x={t.x.toFixed(1)}
              y={t.baseline.toFixed(1)}
              textAnchor="middle"
              fontSize={L.tipSize}
              fontWeight={700}
              fill={tone === 'comparison' && t.inside && t.p >= LIGHT_WEDGE ? surface : WHITE}
              stroke={t.inside ? undefined : surface}
              strokeWidth={t.inside ? undefined : 4}
              paintOrder={t.inside ? undefined : 'stroke'}
              strokeLinejoin={t.inside ? undefined : 'round'}
              pointerEvents="none"
            >
              {t.p}
            </text>
          ))}
          {L.ring.labels.map((lab, i) => (
            <g key={`l-${lab.key}`}>
              <path id={`${uid}${L.id}-${i}`} d={lab.path} fill="none" />
              <text
                className={`btl-pw-lab${on(lab.key)}`}
                data-k={lab.key}
                fontSize={L.ring.size}
                fontWeight={L.ring.style.weight}
                fill={hasValue(slices[i].metric) ? LIGHT : MUTED}
                textAnchor="middle"
                pointerEvents="none"
              >
                <textPath href={`#${uid}${L.id}-${i}`} startOffset="50%">
                  {lab.text}
                </textPath>
              </text>
            </g>
          ))}
          {L.ring.families.map((f, i) => (
            <g key={`f-${f.name}-${i}`} data-family={f.name} pointerEvents="none">
              {f.lines.map((d) => (
                <path
                  key={d}
                  d={d}
                  fill="none"
                  stroke={FAMILY_LINE}
                  strokeWidth={L.ring.style.line}
                />
              ))}
              {f.path ? (
                <>
                  <path id={`${uid}${L.id}-f${i}`} d={f.path} fill="none" />
                  <text
                    fontSize={L.ring.style.family}
                    fontWeight={L.ring.style.familyWeight}
                    fill={MUTED}
                    textAnchor="middle"
                  >
                    <textPath href={`#${uid}${L.id}-f${i}`} startOffset="50%">
                      {f.name}
                    </textPath>
                  </text>
                </>
              ) : null}
            </g>
          ))}
        </g>
      ))}
      {interactive &&
        slices.map((s) => (
          <path
            key={`h-${s.metric.key}`}
            className="btl-pw-hit"
            data-k={s.metric.key}
            d={wedgePath(INNER_RADIUS, OUTER_RADIUS + HIT_OVERREACH, s.h0, s.h1)}
            fill="transparent"
            onPointerEnter={onHitEnter(s.metric.key)}
            onPointerDown={(e) => {
              lastPointer.current = e.pointerType;
            }}
            onClick={onHitClick(s.metric.key)}
          />
        ))}
      <circle
        cx={WHEEL_CX}
        cy={WHEEL_CY}
        r={INNER_RADIUS - 3}
        fill={surface}
        pointerEvents="none"
      />
      <g
        data-mark=""
        transform={`translate(${(WHEEL_CX - 15).toFixed(1)},${(WHEEL_CY - 14.45).toFixed(1)}) scale(${markScale.toFixed(4)})`}
        fill={MARK_RED}
        pointerEvents="none"
      >
        <path d={MARK_L} />
        <path d={MARK_R} />
      </g>
    </svg>
  );

  return (
    <div
      ref={rootRef}
      className={rootClass}
      data-variant={variant}
      data-cmp={comparison ? comparison.name : undefined}
      role={interactive ? 'group' : undefined}
      aria-label={interactive ? ariaLabel : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      onBlur={
        interactive
          ? (e) => {
              // Focus moving to a name in the callout keeps it open.
              if (within(e.currentTarget, e.relatedTarget)) return;
              if (active) activate(null);
              setLiveText('');
            }
          : undefined
      }
      style={{
        position: 'relative',
        width: '100%',
        // On the web the wheel is drawn at its view box size at most, so the
        // desktop label sizes are pixels; the export card fills its column.
        maxWidth: variant === 'social' ? 952 : Math.round(viewBox[2]),
        margin: '0 auto',
      }}
    >
      <style>{CSS}</style>
      {svg}
      {filled && comparison && interactive && active && anchor
        ? (() => {
            const s = slices.find((x) => x.metric.key === active);
            if (!s) return null;
            const m = s.metric;
            const mine = hasValue(m) && !isEvent(m) ? Math.round(m.percentile) : null;
            const theirs = isEvent(m) ? null : cmpPercentile(comparison, m.key);
            const row = (
              who: { label: string; href?: string },
              p: number | null,
              colour: string,
              slot: string
            ) => (
              <div className="btl-pw-callout-row" data-slot={slot} style={{ color: colour }}>
                {who.href ? <a href={who.href}>{who.label}</a> : who.label}
                {p === null
                  ? isEvent(m)
                    ? ', event data'
                    : ', no data'
                  : `, ${percentileText(p)}`}
              </div>
            );
            return (
              <div
                ref={calloutRef}
                className="btl-pw-callout"
                data-slot="percentile-wheel-callout"
                style={{ left: anchor.x, top: anchor.y }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  if (within(svgRef.current, e.relatedTarget)) return;
                  activate(null);
                }}
              >
                <div className="btl-pw-callout-name">{WHEEL_LABELS[m.key] ?? m.shortLabel}</div>
                {row(
                  { label: subject?.label ?? 'Player', href: subject?.href },
                  mine,
                  FILL_SUBJECT,
                  'callout-subject'
                )}
                {row(
                  {
                    label: comparison.label ?? comparison.name,
                    href: comparison.href,
                  },
                  theirs,
                  FILL_COMPARISON,
                  'callout-comparison'
                )}
              </div>
            );
          })()
        : null}
      {interactive && (
        <>
          <ul style={SR_ONLY}>
            {order.map((m) => (
              <li key={m.key}>{describe(m, comparison)}</li>
            ))}
          </ul>
          {announce && (
            <span aria-live="polite" style={SR_ONLY}>
              {liveText}
            </span>
          )}
        </>
      )}
    </div>
  );
}
