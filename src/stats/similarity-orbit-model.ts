/**
 * Similarity orbits (owner, 2026-11-16): a player's headshot at the centre
 * and every other player in his position group in the top five leagues as a
 * dot around him, nearer meaning more alike. This module is the pure half:
 * the data shape, the labels and the layout. `similarity-orbit.tsx` draws it.
 *
 * The data is plain, so game-service's `SimilarityOrbit` (the Compare page,
 * the Stats tab) and the game block's `GameBlockOrbit` both map onto it:
 * members closest first with their ranks, and, where the caller has them,
 * each member's similarity score and roles (the hover card and the roles
 * spotlight; owner, 2026-11-17).
 *
 * The layout is a golden-angle sunflower with equal area per player: the
 * k-th closest sits at radius sqrt(r1² + (R² - r1²)(k + ½) / n), so rank is
 * the radius and direction means nothing. The spiral is turned so the player
 * who matters (the compared player, else the closest) points straight up.
 * Faces sit on stems out from their own dots, pushed further along the stem
 * when they would overlap another face or the centre. Everything is a pure
 * function of the data, so a server render and the first browser render
 * draw the same picture.
 */
import { ordinal } from './format';

export interface OrbitPlayer {
  /** Any stable id; the two orbits of a pair must use the same ids. */
  id: string;
  name: string;
  /** His stored short name ("Kolo Muani"); empty means derive one from `name`. */
  shortName?: string;
  /** His club, short form. */
  club?: string;
  /** His page. */
  url?: string;
  /** A headshot address; the caller can resolve faces another way. */
  imageUrl?: string;
}

export interface OrbitMember extends OrbitPlayer {
  /**
   * 1 is closest; equal scores share a rank. Counts pool members only: a
   * member outside the pool takes no one's place.
   */
  rank: number;
  /**
   * The pair's other player when he is not in this pool (another position
   * group, a league outside the top five): placed against the anchor for the
   * pair only, and left out of the pool's size and everyone else's place.
   */
  outsidePool?: boolean;
  /** How alike he is to the anchor, 0 to 100: the hover card's "73% similar". */
  similarity?: number;
  /**
   * The roles he plays, in the caller's own keys (archetype names on the
   * Compare page): a spotlight on a role lights the members who play it.
   */
  roles?: readonly string[];
  /**
   * How far the score can be trusted (similarity v2). A low-confidence member
   * stays a dot but is never one of the nearest three faces.
   */
  confidence?: 'high' | 'medium' | 'low';
  /** His level against the anchor's: a higher or lower division, or alike. */
  levelRelation?: 'similar' | 'higher' | 'lower';
}

export interface OrbitData {
  anchor: OrbitPlayer;
  /** The pool, plural and lower case: "strikers". */
  plural: string;
  /** Everyone else in the pool, closest first. */
  members: OrbitMember[];
  /**
   * The pool's caption under the orbit: "Strikers". A pair shows its two
   * captions only when they differ (a striker v an attacking midfielder).
   */
  poolLabel?: string;
}

/** The pool's size: the members, without anyone from outside it. */
export function poolSize(data: OrbitData): number {
  return data.members.filter((m) => !m.outsidePool).length;
}

/**
 * The members who can be a face: the pool's, closest first, without any
 * low-confidence member (he stays a dot). Pass `includeOutside` for a pair,
 * whose list can open with the compared player from another pool.
 */
export function faceCandidates(
  members: readonly OrbitMember[],
  includeOutside = false
): OrbitMember[] {
  return members.filter((m) => (includeOutside || !m.outsidePool) && m.confidence !== 'low');
}

/** The closest member of the pool itself. */
function closestInPool(data: OrbitData): OrbitMember | undefined {
  return data.members.find((m) => !m.outsidePool);
}

/** The index of a player among the members, -1 when he is not one. */
export function memberIndex(data: OrbitData, id: string): number {
  return data.members.findIndex((m) => m.id === id);
}

/**
 * A pool member shares his rank (his score). Ranks count pool members only,
 * so equal ranks mean equal scores among them; an outsider is never joint.
 */
export function isJoint(data: OrbitData, index: number): boolean {
  const m = data.members[index];
  if (!m || m.outsidePool) return false;
  return data.members.some((o, i) => i !== index && !o.outsidePool && o.rank === m.rank);
}

/**
 * The strip's place: "Closest to Mbappé", "49th closest to Haaland". Ties
 * are broken by the members' order (the player page's order, then the id;
 * owner, 2026-11-16), so the strip never reads "joint". The accessible
 * labels do.
 */
export function rankPhrase(data: OrbitData, index: number, anchorShort: string): string {
  const m = data.members[index];
  if (!m) return '';
  if (m.outsidePool) {
    // Where he would sit among the pool: "43rd closest to Haaland among strikers".
    const among = data.plural ? ` among ${data.plural}` : '';
    return m.rank === 1
      ? `Closest to ${anchorShort}${among}`
      : `${ordinal(m.rank)} closest to ${anchorShort}${among}`;
  }
  const place = 1 + data.members.slice(0, index).filter((o) => !o.outsidePool).length;
  if (place === 1) return `Closest to ${anchorShort}`;
  return `${ordinal(place)} closest to ${anchorShort}`;
}

/**
 * A pair's orbit, for screen readers: "Erling Haaland is joint 85th closest
 * of the 157 other strikers to Kylian Mbappé. Closest: Donyell Malen."
 */
export function pairOrbitLabel(data: OrbitData, compared: OrbitPlayer): string {
  const pool = `the ${poolSize(data)} other ${data.plural || 'players'}`;
  const closest = closestInPool(data)?.name ?? '';
  const i = memberIndex(data, compared.id);
  if (i < 0) return `${data.anchor.name} among ${pool}. Closest: ${closest}.`;
  const joint = isJoint(data, i);
  const rank = data.members[i]!.rank;
  if (data.members[i]!.outsidePool) {
    // No "joint" here: his rank leaves him out of the pool's count, so a
    // pool member just below him can share the number without his score.
    const place = rank === 1 ? 'closest' : `${ordinal(rank)} closest`;
    return `${compared.name}, from outside this pool, would be ${place} of ${pool} to ${data.anchor.name}. Closest: ${closest}.`;
  }
  if (rank === 1 && !joint)
    return `${compared.name} is the closest of ${pool} to ${data.anchor.name}.`;
  const place = rank === 1 ? 'closest' : `${ordinal(rank)} closest`;
  return `${compared.name} is ${joint ? 'joint ' : ''}${place} of ${pool} to ${data.anchor.name}. Closest: ${closest}.`;
}

/**
 * One orbit, for screen readers: "Kylian Mbappé at the centre, the 157 other
 * strikers in the top five leagues around him, nearer means more similar.
 * Closest: Donyell Malen, Nicolas Jackson, Georges Mikautadze."
 */
export function singleOrbitLabel(data: OrbitData): string {
  const top = faceCandidates(data.members)
    .slice(0, 3)
    .map((m) => m.name)
    .filter(Boolean)
    .join(', ');
  return `${data.anchor.name} at the centre, the ${poolSize(data)} other ${data.plural || 'players'} in the top five leagues around him, nearer means more similar. Closest: ${top}.`;
}

/**
 * Where a selected player sits in each orbit he is a member of, joined:
 * "Closest to Mbappé · Joint 49th closest to Haaland". A centre player gets
 * the other direction only.
 */
export function placesLine(
  orbits: readonly OrbitData[],
  shortNames: readonly string[],
  id: string
): string {
  return placeLines(orbits, shortNames, id).join(' · ');
}

/** His place in each orbit he is in, one phrase per orbit: the strip's lines. */
export function placeLines(
  orbits: readonly OrbitData[],
  shortNames: readonly string[],
  id: string
): string[] {
  return orbits
    .map((o, k) => {
      const i = memberIndex(o, id);
      return i >= 0 ? rankPhrase(o, i, shortNames[k] ?? o.anchor.name) : '';
    })
    .filter(Boolean);
}

/**
 * The dot to ring in an orbit for a pick in another (or the same) orbit:
 * the player himself, or, when he is this orbit's centre, the other centre's
 * dot here (the same pair, seen from this side).
 */
export function linkedDot(
  pickId: string | null,
  pickOrbit: number,
  orbits: readonly OrbitData[],
  orbit: number
): string | null {
  const here = orbits[orbit];
  if (!pickId || !here) return null;
  if (pickId === here.anchor.id) {
    return orbit === pickOrbit ? null : (orbits[pickOrbit]?.anchor.id ?? null);
  }
  return memberIndex(here, pickId) >= 0 ? pickId : null;
}

/* ── the hover card and the strip ───────────────────────────────────────── */

/** His place in words, ties broken as the strip's: "closest", "16th closest". */
export function placeWords(data: OrbitData, index: number): string {
  const m = data.members[index];
  if (!m) return '';
  const place = m.outsidePool
    ? m.rank
    : 1 + data.members.slice(0, index).filter((o) => !o.outsidePool).length;
  return place === 1 ? 'closest' : `${ordinal(place)} closest`;
}

function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * One orbit's card and strip lines for a member: "73% similar to Haaland",
 * then "16th closest of 157 strikers". Without a score, the strip's place
 * alone ("16th closest to Haaland"). A member from outside the pool gets
 * where he would sit among it.
 */
export function orbitCardLines(data: OrbitData, index: number, anchorShort: string): string[] {
  const m = data.members[index];
  if (!m) return [];
  const extra = [
    ...(m.confidence === 'low' ? ['Low confidence'] : []),
    ...(m.levelRelation === 'higher' ? ['A level above'] : []),
    ...(m.levelRelation === 'lower' ? ['A level below'] : []),
  ];
  if (m.similarity === undefined) return [rankPhrase(data, index, anchorShort), ...extra];
  const first = `${m.similarity}% similar to ${anchorShort}`;
  if (m.outsidePool) return [first, rankPhrase(data, index, anchorShort), ...extra];
  return [
    first,
    `${capitalise(placeWords(data, index))} of ${poolSize(data)} ${data.plural || 'players'}`,
    ...extra,
  ];
}

/**
 * A pair's card and strip lines for a player: one per orbit he is a member
 * of, the orbit drawn now first: "78% like Mbappé, 6th closest", "73% like
 * Haaland, 19th closest". Without a score, the strip's place.
 */
export function pairCardLines(
  orbits: readonly OrbitData[],
  shortNames: readonly string[],
  id: string,
  first = 0
): string[] {
  const order = [first, ...orbits.map((_, k) => k).filter((k) => k !== first)];
  return order.flatMap((k) => {
    const o = orbits[k];
    const i = o ? memberIndex(o, id) : -1;
    if (!o || i < 0) return [];
    const m = o.members[i]!;
    const short = shortNames[k] ?? o.anchor.name;
    return [
      m.similarity === undefined
        ? rankPhrase(o, i, short)
        : `${m.similarity}% like ${short}, ${placeWords(o, i)}`,
    ];
  });
}

/* ── the roles spotlight ────────────────────────────────────────────────── */

/**
 * A spotlight on roles: the members who play any of `roles` light up, and
 * `label` names them in the caption ("Box Threat", "Dribbler, Duel Winner
 * or Creative Forward").
 */
export interface OrbitSpotlight {
  roles: readonly string[];
  label: string;
}

/** The members a spotlight lights: those who play any of its roles. */
export function spotlightIds(
  data: OrbitData,
  spot: OrbitSpotlight | null | undefined
): Set<string> {
  const out = new Set<string>();
  if (!spot || spot.roles.length === 0) return out;
  for (const m of data.members) {
    if (m.roles?.some((r) => spot.roles.includes(r))) out.add(m.id);
  }
  return out;
}

/** The spotlight's caption: "Box Threat: 18 of the 157 other strikers". */
export function spotlightLine(data: OrbitData, spot: OrbitSpotlight): string {
  const ids = spotlightIds(data, spot);
  const n = data.members.filter((m) => !m.outsidePool && ids.has(m.id)).length;
  return `${spot.label}: ${n} of the ${poolSize(data)} other ${data.plural || 'players'}`;
}

/**
 * Where the hover card goes, in px from the orbit's top left: beside a face
 * (the side with room), else below or above the dot, away from the centre;
 * kept inside `minX`..`maxX` (the viewport's edges, as the orbit sees them)
 * and off the top of the viewport (`minY`).
 */
export interface CardSpot {
  left: number;
  top: number;
  side: 'above' | 'below' | 'left' | 'right';
}

export function placeCard(o: {
  /** The point the card points at: the face's or the dot's centre. */
  x: number;
  y: number;
  /** What the card must clear round the point: the face's or the dot's radius. */
  clear: number;
  /** The card is beside a face, else above or below a dot. */
  face: boolean;
  /** The orbit's centre, to place away from it. */
  cx: number;
  cy: number;
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  gap?: number;
}): CardSpot {
  const gap = o.gap ?? 10;
  const clampX = (l: number) => Math.max(o.minX, Math.min(o.maxX - o.width, l));
  const fitsX = (l: number) => l >= o.minX && l + o.width <= o.maxX;
  const vertical = (): CardSpot => {
    const belowFirst = o.y >= o.cy;
    const above = o.y - o.clear - gap - o.height;
    const below = o.y + o.clear + gap;
    const side = belowFirst || above < o.minY ? 'below' : 'above';
    return { left: clampX(o.x - o.width / 2), top: side === 'below' ? below : above, side };
  };
  if (o.face) {
    const right = o.x + o.clear + gap;
    const left = o.x - o.clear - gap - o.width;
    const order: ('right' | 'left')[] = o.x <= o.cx ? ['right', 'left'] : ['left', 'right'];
    for (const side of order) {
      const l = side === 'right' ? right : left;
      if (fitsX(l)) return { left: l, top: Math.max(o.minY, o.y - o.height / 2), side };
    }
  }
  return vertical();
}

/* ── face labels (a share card) ─────────────────────────────────────────── */

/** Narrowest a label is cut to beside its face: a few letters and the %. */
const MIN_NARROW = 56;
/** Space kept between two labels, in px. */
const LABEL_GAP = 2;
/** A label slid along its face's edge keeps this much of itself against the face, in px. */
const SLIDE_HOLD = 12;
const SLIDE_STEP = 2;

export type FaceLabelSide = 'above' | 'below' | 'left' | 'right';

export interface FaceLabelSpot {
  /** The label box's top left, in px from the orbit field's top left. */
  left: number;
  top: number;
  side: FaceLabelSide;
  /** Set when the label had to be narrowed to fit beside its face: its width, in px. */
  width?: number;
}

/**
 * Where a face's name goes on a still orbit (a share card; owner,
 * 2026-11-18): beside the face on the side away from the centre, kept
 * inside `minX`..`maxX` and `minY`..`maxY` (the card's padding, as the
 * field sees it). A face mostly above or below the centre takes its label
 * above or below; the rest take it left or right. When that side runs out
 * of room the label tries the other vertical sides, then the side towards
 * the centre. A spot is valid when the label stays inside the bounds,
 * covers no face (`avoid`) and overlaps no placed label (`taken`). The whole
 * name is tried everywhere first: every side straight against its face, then
 * slid along it. Only when none is valid is the name cut with an ellipsis, on
 * the side that keeps the most of it; with no room even for that, the first
 * side is kept and moved inside.
 */
export function placeFaceLabel(o: {
  /** The face's centre. */
  x: number;
  y: number;
  /** What the label clears round the face: its radius and a gap. */
  clear: number;
  /** The orbit's centre. */
  cx: number;
  cy: number;
  /** The label's size. */
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** Other faces and the centre, as circles the label must not cover. */
  avoid?: readonly { x: number; y: number; r: number }[];
  /** Labels already placed (their boxes): this one overlaps none. */
  taken?: readonly { left: number; top: number; width: number; height: number }[];
}): FaceLabelSpot {
  const dx = o.x - o.cx;
  const dy = o.y - o.cy;
  const d = Math.hypot(dx, dy) || 1;
  const across: FaceLabelSide = dx >= 0 ? 'right' : 'left';
  const along: FaceLabelSide = dy < 0 ? 'above' : 'below';
  const flip: Record<FaceLabelSide, FaceLabelSide> = {
    above: 'below',
    below: 'above',
    left: 'right',
    right: 'left',
  };
  const order: FaceLabelSide[] =
    Math.abs(dx) / d < 0.4
      ? [along, across, flip[along], flip[across]]
      : [across, along, flip[along], flip[across]];
  const box = (side: FaceLabelSide): FaceLabelSpot => {
    switch (side) {
      case 'right':
        return { side, left: o.x + o.clear, top: o.y - o.height / 2 };
      case 'left':
        return { side, left: o.x - o.clear - o.width, top: o.y - o.height / 2 };
      case 'above':
        return { side, left: o.x - o.width / 2, top: o.y - o.clear - o.height };
      default:
        return { side, left: o.x - o.width / 2, top: o.y + o.clear };
    }
  };
  const covers = (b: FaceLabelSpot, c: { x: number; y: number; r: number }, w = o.width) => {
    const nx = Math.max(b.left, Math.min(c.x, b.left + w));
    const ny = Math.max(b.top, Math.min(c.y, b.top + o.height));
    return Math.hypot(c.x - nx, c.y - ny) < c.r;
  };
  const taken = o.taken ?? [];
  const clashes = (b: FaceLabelSpot, w: number) =>
    taken.some(
      (t) =>
        b.left < t.left + t.width + LABEL_GAP &&
        t.left < b.left + w + LABEL_GAP &&
        b.top < t.top + t.height + LABEL_GAP &&
        t.top < b.top + o.height + LABEL_GAP
    );
  const inside = (b: FaceLabelSpot, w = o.width) =>
    b.left >= o.minX && b.left + w <= o.maxX && b.top >= o.minY && b.top + o.height <= o.maxY;
  const fits = (b: FaceLabelSpot) =>
    inside(b) && !(o.avoid ?? []).some((c) => covers(b, c)) && !clashes(b, o.width);
  // 1. The whole name on a side, straight against its face.
  for (const side of order) {
    const b = box(side);
    if (fits(b)) return b;
  }
  // 2. Slid inside the bounds: the first side that then clears every face,
  // its own included.
  const clamp = (b: FaceLabelSpot): FaceLabelSpot => ({
    side: b.side,
    left: Math.max(o.minX, Math.min(o.maxX - o.width, b.left)),
    top: Math.max(o.minY, Math.min(o.maxY - o.height, b.top)),
  });
  const own = { x: o.x, y: o.y, r: o.clear - 1 };
  const circles = [own, ...(o.avoid ?? [])];
  const free = (b: FaceLabelSpot, w = o.width) =>
    !circles.some((c) => covers(b, c, w)) && !clashes(b, w);
  for (const side of order) {
    const b = clamp(box(side));
    if (free(b)) return b;
  }
  // 3. Slid along the edge of its face, the nearest spot to straight first,
  // keeping a few px of the label against the face.
  for (const side of order) {
    const start = box(side);
    const vertical = side === 'above' || side === 'below';
    const span = vertical ? o.width : o.height;
    const lo = Math.max(vertical ? o.minX : o.minY, (vertical ? o.x : o.y) - span + SLIDE_HOLD);
    const hi = Math.min((vertical ? o.maxX : o.maxY) - span, (vertical ? o.x : o.y) - SLIDE_HOLD);
    const from = vertical ? start.left : start.top;
    const tries: number[] = [];
    for (let v = lo; v <= hi; v += SLIDE_STEP) tries.push(v);
    tries.sort((p, q) => Math.abs(p - from) - Math.abs(q - from));
    for (const v of tries) {
      const b: FaceLabelSpot = vertical ? { ...start, left: v } : { ...start, top: v };
      if (inside(b) && free(b)) return b;
    }
  }
  // 4. No side holds the whole name: cut it, on the side that keeps the most.
  // The room beside the face is all there is; `MIN_NARROW` px is the least
  // worth showing.
  let best: FaceLabelSpot | null = null;
  for (const side of order) {
    if (side !== 'left' && side !== 'right') continue;
    const room = side === 'left' ? o.x - o.clear - o.minX : o.maxX - (o.x + o.clear);
    if (room < MIN_NARROW || room >= o.width) continue;
    if (best && room <= (best.width ?? 0)) continue;
    const left = side === 'left' ? o.x - o.clear - room : o.x + o.clear;
    const b: FaceLabelSpot = { side, left, top: o.y - o.height / 2, width: room };
    if ((o.avoid ?? []).some((c) => covers(b, c, room)) || clashes(b, room)) continue;
    best = b;
  }
  if (best) return best;
  return clamp(box(order[0]!));
}

/* ── geometry ───────────────────────────────────────────────────────────── */

export interface OrbitScale {
  /** The square's side, in its own units (the SVG viewBox). */
  size: number;
  /** The centre headshot's diameter. */
  face: number;
  /** A small headshot's diameter. */
  head: number;
  /** A dot's radius. */
  dot: number;
}

/** 380 wide: a desktop orbit of a pair (mock build3.py's design size). */
export const ORBIT_REGULAR: OrbitScale = { size: 380, face: 76, head: 30, dot: 3.4 };
/**
 * About 170 wide: a pair side by side on a phone, faces enlarged as the
 * mock does under 250 px so they stay recognisable.
 */
export const ORBIT_COMPACT: OrbitScale = { size: 170, face: 40, head: 18.5, dot: 1.8 };
/** One orbit alone: one column, faces as mock build5.py. */
export const ORBIT_SINGLE: OrbitScale = { size: 340, face: 68, head: 29, dot: 2.9 };
/**
 * One orbit on a share card (owner, 2026-11-18): the single orbit's field
 * with bigger faces, so the named players read at 1080 px.
 */
export const ORBIT_CARD: OrbitScale = { size: 340, face: 68, head: 38, dot: 2.9 };

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** Gap kept between faces, and between a face and the centre. */
const FACE_GAP = 3;
/**
 * The shortest stem from a dot to its face, at the 380-unit scale (others
 * scale with it): long enough to read as a line (owner, 2026-11-17).
 */
export const STEM_MIN = 12;

export interface DotPlace {
  x: number;
  y: number;
  /** Distance from the centre. */
  r: number;
  /** Angle from the centre, radians. */
  a: number;
}

export interface FacePlace {
  index: number;
  size: number;
  /** The face's centre. */
  x: number;
  y: number;
  /** Where the stem leaves the dot and where it meets the face. */
  stem: [x1: number, y1: number, x2: number, y2: number];
}

export interface OrbitLayout {
  scale: OrbitScale;
  cx: number;
  cy: number;
  /** The field's radius. */
  R: number;
  dots: DotPlace[];
  faces: FacePlace[];
  /** Units the faces reach past the square on each side, for margins. */
  overflow: { top: number; right: number; bottom: number; left: number };
}

function innerRadius(scale: OrbitScale): number {
  return scale.face / 2 + scale.dot * 2 + 4;
}

/** The sunflower: one place per member, closest first, `up` pointing up. */
export function orbitDots(n: number, scale: OrbitScale, up: number): DotPlace[] {
  const c = scale.size / 2;
  const R = c - 2;
  const r1 = innerRadius(scale);
  const rot = -Math.PI / 2 - Math.max(0, up) * GOLDEN_ANGLE;
  const out: DotPlace[] = [];
  for (let k = 0; k < n; k++) {
    const r = Math.sqrt(r1 * r1 + ((R * R - r1 * r1) * (k + 0.5)) / n);
    const a = k * GOLDEN_ANGLE + rot;
    out.push({ x: c + r * Math.cos(a), y: c + r * Math.sin(a), r, a });
  }
  return out;
}

/**
 * Places faces on stems out from their dots, in the order given (the first
 * keeps the shortest stem). A face that would overlap the centre face or a
 * face already placed is pushed further out along its stem.
 */
export function placeFaces(
  dots: readonly DotPlace[],
  wanted: readonly { index: number; size: number }[],
  scale: OrbitScale
): FacePlace[] {
  const c = scale.size / 2;
  const placed: FacePlace[] = [];
  for (const { index, size } of wanted) {
    const d = dots[index];
    if (!d) continue;
    const ux = Math.cos(d.a);
    const uy = Math.sin(d.a);
    const clear = (x: number, y: number) =>
      Math.hypot(x - c, y - c) >= scale.face / 2 + size / 2 + FACE_GAP &&
      placed.every((f) => Math.hypot(x - f.x, y - f.y) >= f.size / 2 + size / 2 + FACE_GAP);
    let L = scale.dot + STEM_MIN * (scale.size / ORBIT_REGULAR.size) + size / 2;
    let x = d.x + L * ux;
    let y = d.y + L * uy;
    for (let step = 0; step < 400 && !clear(x, y); step++) {
      L += 0.5;
      x = d.x + L * ux;
      y = d.y + L * uy;
    }
    const s1 = scale.dot + 0.5;
    const s2 = L - size / 2;
    placed.push({
      index,
      size,
      x,
      y,
      stem: [d.x + s1 * ux, d.y + s1 * uy, d.x + s2 * ux, d.y + s2 * uy],
    });
  }
  return placed;
}

export function orbitLayout(
  n: number,
  scale: OrbitScale,
  up: number,
  wanted: readonly { index: number; size: number }[]
): OrbitLayout {
  const dots = orbitDots(n, scale, up);
  const faces = placeFaces(dots, wanted, scale);
  const s = scale.size;
  const ring = 4;
  const overflow = { top: 0, right: 0, bottom: 0, left: 0 };
  for (const f of faces) {
    const h = f.size / 2 + ring;
    overflow.top = Math.max(overflow.top, h - f.y);
    overflow.left = Math.max(overflow.left, h - f.x);
    overflow.bottom = Math.max(overflow.bottom, f.y + h - s);
    overflow.right = Math.max(overflow.right, f.x + h - s);
  }
  return { scale, cx: s / 2, cy: s / 2, R: s / 2 - 2, dots, faces, overflow };
}

/** The nearest dot within `reach` units of (x, y), else -1. */
export function nearestDot(dots: readonly DotPlace[], x: number, y: number, reach: number): number {
  let best = -1;
  let bestD = reach;
  dots.forEach((d, i) => {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= bestD) {
      best = i;
      bestD = dist;
    }
  });
  return best;
}

/* ── ambient drift ──────────────────────────────────────────────────────── */

/** FNV-1a: a stable 32-bit hash of the player id. */
function hash(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export interface Drift {
  /** Seconds for one loop. */
  period: number;
  /** Seconds into the loop it starts at. */
  phase: number;
  /** Half-widths of the loop, in units; the sign of `ry` is the direction. */
  rx: number;
  ry: number;
}

/**
 * A dot's slow loop around its home, seeded from the player id so it is the
 * same on every render. At most `maxShare` of the spacing between dots in
 * each direction, so neighbours never cross and the order never changes.
 */
export function driftFor(id: string, n: number, scale: OrbitScale, maxShare = 0.14): Drift {
  const R = scale.size / 2 - 2;
  const r1 = innerRadius(scale);
  const spacing = Math.sqrt((Math.PI * (R * R - r1 * r1)) / Math.max(1, n));
  const amp = spacing * maxShare;
  const h = hash(id);
  const u = (shift: number) => ((h >>> shift) & 0xff) / 255;
  const period = 9 + u(0) * 7;
  return {
    period,
    phase: u(8) * period,
    rx: amp * (0.55 + 0.45 * u(16)),
    ry: amp * (0.55 + 0.45 * u(24)) * (h & 1 ? 1 : -1),
  };
}

/** The four corners of a drift loop, for an animation's keyframes. */
export function driftKeyframes(d: Drift, unit: (v: number) => string): Keyframe[] {
  const t = (x: number, y: number) => ({ transform: `translate(${unit(x)}, ${unit(y)})` });
  return [
    { ...t(d.rx, 0), offset: 0 },
    { ...t(0, d.ry), offset: 0.25 },
    { ...t(-d.rx, 0), offset: 0.5 },
    { ...t(0, -d.ry), offset: 0.75 },
    { ...t(d.rx, 0), offset: 1 },
  ];
}

/**
 * A combined pair's accessible name, both directions whichever orbit is
 * drawn: "Haaland is Mbappé's 85th closest of the 157 other strikers.
 * Mbappé is Haaland's 67th closest."
 */
export function combinedOrbitLabel(
  orbits: readonly [OrbitData, OrbitData],
  shortNames: readonly [string, string]
): string {
  const place = (o: OrbitData, id: string) => {
    const m = o.members[memberIndex(o, id)];
    if (!m) return '';
    return m.rank === 1 ? 'closest' : `${ordinal(m.rank)} closest`;
  };
  const [a, b] = orbits;
  const ab = place(a, b.anchor.id);
  const ba = place(b, a.anchor.id);
  const pool = `the ${poolSize(a)} other ${a.plural || 'players'}`;
  const first = ab
    ? `${shortNames[1]} is ${shortNames[0]}'s ${ab} of ${pool}.`
    : `${shortNames[0]} among ${pool}.`;
  const second = ba ? ` ${shortNames[0]} is ${shortNames[1]}'s ${ba}.` : '';
  return first + second;
}
