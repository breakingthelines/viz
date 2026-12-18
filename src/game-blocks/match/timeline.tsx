import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { GameBlockComponentProps } from '../block-props';
import {
  BlockFrame,
  CrestCell,
  LabelCell,
  NumCell,
  Row,
  Rows,
  SectionHeading,
  TABULAR,
  playerHeadshotUrl,
  resolveMediaSrc,
  teamCrestSrc,
  useBlockLayout,
  useBlockScale,
  useBlockSkin,
  useMediaBase,
  useWordStyle,
} from '../skin/index';
import { matchFrame } from '../parts/match-common';
import { AssistIcon, EventIcon, eventIconKind } from '../parts/event-icons';
import { playerPagePath } from '../player/orbit-links';
import {
  PHASE_LABEL,
  SHOOTOUT_LABEL,
  howLine,
  isGoalRow,
  liveClock,
  shortName,
  timelineModel,
  type LiveClock,
  type ShootoutKick,
  type TimelineModel,
  type TimelineRow,
} from '../parts/timeline-model';
import type { GameBlockMatchJson } from '../parts/team-league-match-common';
import type { MatchTimelineDataJson } from './types';

/**
 * Match › Timeline (direction B): the small score, a minimal strip, then the
 * goals and red cards as a list under "First half" and "Second half". The
 * strip draws dots only (an own goal a hollow ring, a red card a red card),
 * home above the line and away below, a crest at the start of each lane;
 * each half is its own segment and runs on by its stoppage time, so 90+2'
 * and 90+6' sit apart and in order. Each row: the minute, the side's crest,
 * the player's headshot, the name, how it came ("Assist Mazraoui",
 * "Penalty", "Own goal", "Second yellow") and the running score. No
 * substitutions, yellow cards or VAR checks. A match decided on penalties
 * ends with "Penalty shootout": each kick in order, Scored or Missed, and the
 * running shootout score; kicks are never on the strip or in the score.
 */
export function MatchTimelineBlock(props: GameBlockComponentProps<MatchTimelineDataJson>) {
  const data = props.config.data ?? {};
  const extra = props.config.options?.extra;
  const page: PageOptions = {
    // A page that already shows the match: no title, crests or big score.
    bare: extra?.chrome === 'none',
    newest: extra?.order === 'newest',
    live: liveClock(extra),
    // A glyph per row, in its own column by the minute: on for a page, off
    // for an article or a share card, either way by `icons: "on" | "off"`.
    icons: extra?.icons ? extra.icons === 'on' : extra?.chrome === 'none',
    all: extra?.events === 'all',
  };
  const model = timelineModel(data, {
    events: extra?.events === 'all' ? 'all' : 'key',
    live: page.live,
  });
  const match = data.match;
  return (
    <BlockFrame
      {...matchFrame(props, match, 'timeline')}
      bare={page.bare}
      annotate={{ target: '[data-timeline-row] [data-num]' }}
    >
      <TimelineBody model={model} match={match} page={page} />
    </BlockFrame>
  );
}

/**
 * What a host page asks for through `config.options.extra`, all optional:
 * `chrome: "none"` (bare), `order: "newest"`, `events: "all"`, and the live
 * clock `liveMinute` ("67", "90+3") with `livePhase: "HT"` at half time, and
 * `icons: "on" | "off"` (a glyph per row: on by default for a page, off
 * otherwise). Articles and share cards set none of them and look as before.
 */
interface PageOptions {
  bare: boolean;
  newest: boolean;
  live: LiveClock | undefined;
  icons: boolean;
  /** `events: "all"`: yellow cards, substitutions and VAR checks as well. */
  all: boolean;
}

/**
 * The strip and the list share one highlight: hovering or focusing a row, or
 * hovering, focusing or tapping its dot, lights both. A saved image is drawn
 * still, with no highlight and nothing focusable.
 */
function TimelineBody({
  model,
  match,
  page,
}: {
  model: TimelineModel;
  match: GameBlockMatchJson | undefined;
  page: PageOptions;
}) {
  const { look, capturing } = useBlockLayout();
  const scale = useBlockScale();
  const [active, setActive] = useState<number | undefined>(undefined);
  const live = !capturing;
  const hl = live ? { active, setActive } : { active: undefined, setActive: () => {} };
  return (
    <>
      {look === 'poster' || page.bare ? null : <SmallScore match={match} />}
      {model.rows.length > 0 || model.shootout.length > 0 ? (
        <>
          {model.rows.length > 0 ? (
            <div
              style={{
                marginTop: look === 'poster' || page.bare ? 0 : scale.sectionGap,
              }}
            >
              <MiniStrip
                model={model}
                match={match}
                hl={hl}
                interactive={live}
                clock={page.live}
                page={page.bare}
                all={page.all}
              />
            </div>
          ) : null}
          <div style={{ marginTop: scale.sectionGap }}>
            <EventList model={model} match={match} hl={hl} interactive={live} page={page} />
          </div>
        </>
      ) : null}
    </>
  );
}

interface Highlight {
  active: number | undefined;
  setActive: (i: number | undefined) => void;
}

/** "Dorgu 90+6', 4-4": a dot's name, minute and the score after it. */
export function markLabel(r: TimelineRow): string {
  const who = r.player ? shortName(r.player) : 'Goal';
  const tail = r.score ? `, ${r.score[0]}-${r.score[1]}` : `, ${howLine(r)}`;
  return `${who} ${r.minute}'${tail}`;
}

/** Text for a screen reader only: "Assist " beside the pass arrow. */
const VISUALLY_HIDDEN: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

function SmallScore({ match }: { match: GameBlockMatchJson | undefined }) {
  const skin = useBlockSkin();
  const scale = useBlockScale();
  const { look } = useBlockLayout();
  if (!match) return null;
  return (
    <div
      data-block-anchor="hero"
      style={{
        ...TABULAR,
        fontFamily: look === 'editorial' ? skin.fontSerif : skin.fontSans,
        fontWeight: 700,
        fontSize: Math.round(scale.hero * 0.6),
        lineHeight: 0.9,
        letterSpacing: '-0.02em',
        color: 'var(--btl-block-ink-1)',
        display: 'inline-block',
      }}
    >
      {match.home?.score ?? 0}-{match.away?.score ?? 0}
    </div>
  );
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A match's halves on the strip: regular time, then extra time when it was played. */
const HALF_START = [0, 45, 90, 105] as const;
const HALF_LEN = [45, 45, 15, 15] as const;

export interface StripSegment {
  /** x of the half's first minute. */
  start: number;
  /** x of its nominal end (45', 90', 105', 120'). */
  end: number;
  /** x of its end with the stoppage time reached. */
  endReach: number;
}

/**
 * The strip's halves laid out across `width`: two for a match decided in 90
 * minutes, four (the extra-time halves are 15 minutes each) when `et` gives
 * their stoppage time. Every minute is the same width, each half runs on by
 * its stoppage time, and `gap` px separate the halves.
 */
export function stripSegments(
  reach: [number, number],
  width: number,
  x0: number,
  gap: number,
  et?: [number, number]
): StripSegment[] {
  const reaches = et ? [...reach, ...et] : [...reach];
  const lens = reaches.map((r, i) => HALF_LEN[i]! + r);
  const sc = (width - x0 - gap * (lens.length - 1)) / lens.reduce((a, b) => a + b, 0);
  let at = x0;
  return lens.map((len, i) => {
    const start = at;
    at += len * sc + gap;
    return { start, end: start + HALF_LEN[i]! * sc, endReach: start + len * sc };
  });
}

/** The strip's x for a row, in px from the left. */
export function stripX(
  r: Pick<TimelineRow, 'base' | 'added' | 'phase'>,
  reach: [number, number],
  width: number,
  x0: number,
  gap: number,
  et?: [number, number]
): number {
  const segs = stripSegments(reach, width, x0, gap, et);
  const i = Math.min(r.phase, segs.length) - 1;
  const seg = segs[i]!;
  const sc = (segs[0]!.end - segs[0]!.start) / 45;
  return (
    seg.start + (Math.min(r.base, HALF_START[i]! + HALF_LEN[i]!) - HALF_START[i]! + r.added) * sc
  );
}

/** Distance of a lane from the axis, and of each stacked level from the lane. */
const LANE = 10;
const STACK = 8;
/** Goals, own goals and reds lead; the rest are quiet marks. */
const LEAD_GAP = 11;
const QUIET_GAP = 8;

export interface StripMark {
  index: number;
  r: TimelineRow;
  /** The row's true x on the strip. */
  x: number;
}

export interface PlacedMark extends StripMark {
  /** Quiet marks (yellow, sub, VAR) draw smaller than goals and reds. */
  quiet: boolean;
  /** 0 on the lane; 1, 2 ... are stacked outward when marks share a minute. */
  level: number;
}

/**
 * Where each strip mark sits. Goals and reds go first and keep the lane: two
 * in one lane never closer than 11px, the later nudged right. The quiet marks
 * (yellow cards, substitutions, VAR checks, only when `all`) then take the
 * lane where they clear every mark placed there, else the first level out
 * that is clear, so a minute with a goal, a card and two substitutions stacks
 * and none hides another. Shootout kicks are not rows, so never drawn.
 */
export function placeMarks(marks: StripMark[], all: boolean): PlacedMark[] {
  const out: PlacedMark[] = [];
  const last = { home: -99, away: -99 };
  for (const m of marks) {
    if (!(isGoalRow(m.r) || m.r.kind === 'red')) continue;
    let x = m.x;
    if (x - last[m.r.side] < LEAD_GAP) x = last[m.r.side] + LEAD_GAP;
    last[m.r.side] = x;
    out.push({ ...m, x, quiet: false, level: 0 });
  }
  if (all) {
    for (const m of marks) {
      if (!(m.r.kind === 'yellow' || m.r.kind === 'sub' || m.r.kind === 'var')) continue;
      const gap = (other: PlacedMark) => (other.quiet ? QUIET_GAP : LEAD_GAP - 1);
      let level = 0;
      while (
        out.some((o) => o.r.side === m.r.side && o.level === level && Math.abs(o.x - m.x) < gap(o))
      )
        level++;
      out.push({ ...m, quiet: true, level });
    }
  }
  return out.sort((a, b) => a.index - b.index);
}

function MiniStrip({
  model,
  match,
  hl,
  interactive,
  clock,
  page,
  all,
}: {
  model: TimelineModel;
  match: GameBlockMatchJson | undefined;
  hl: Highlight;
  interactive: boolean;
  clock?: LiveClock;
  /** A match page's strip: one clean line per half, no dotted stoppage run. */
  page?: boolean;
  /** Yellow cards, substitutions and VAR checks as quiet marks. */
  all?: boolean;
}) {
  const { narrow } = useBlockLayout();
  const skin = useBlockSkin();
  const [ref, measured] = useWidth<HTMLDivElement>();
  const width = measured || (narrow ? 358 : 680);
  const x0 = narrow ? 26 : 30;
  const gap = 8;
  const { reach } = model;
  const et = model.extraTime ? model.reachEt : undefined;
  // Keep the last mark and the end label inside the box.
  const span = width - 6;
  const segs = stripSegments(reach, span, x0, gap, et);
  const crest = narrow ? 15 : 16;
  const placed = placeMarks(
    model.rows.map((r, index) => ({
      index,
      r,
      x: stripX(r, reach, span, x0, gap, et),
    })),
    !!all
  );
  const levels = { home: 0, away: 0 };
  for (const m of placed) levels[m.r.side] = Math.max(levels[m.r.side], m.level);
  // Stacked marks need room: the lanes grow outward, the axis labels follow.
  const LY = 22 + STACK * levels.home;
  const H = 52 + STACK * (levels.home + levels.away);
  const marks = placed.map((m) => ({
    ...m,
    px: m.x,
    y: m.r.side === 'home' ? LY - LANE - STACK * m.level : LY + LANE + STACK * m.level,
  }));
  // The live marker: where the match is now. Beyond it the line is dimmed.
  const nowX = clock ? stripX(clock, reach, span, x0, gap, et) : undefined;
  const nowText = clock
    ? clock.paused
      ? 'HT'
      : `${clock.base}${clock.added ? `+${clock.added}` : ''}'`
    : '';
  const mediaBase = useMediaBase();
  const crestOf = (side: 'home' | 'away') =>
    resolveMediaSrc(teamCrestSrc(match?.[side]?.team), mediaBase);
  const line = (a: number, b: number, dotted?: boolean) => {
    // Split at the live marker: the part after it is dimmed.
    const cuts =
      nowX !== undefined && nowX > a && nowX < b
        ? [
            [a, nowX, false],
            [nowX, b, true],
          ]
        : [[a, b, nowX !== undefined && nowX <= a]];
    return cuts.map(([x1, x2, dim]) => (
      <line
        key={`${x1}-${x2}`}
        x1={x1 as number}
        x2={x2 as number}
        y1={LY}
        y2={LY}
        stroke={dotted ? 'var(--btl-block-ink-4)' : 'var(--btl-block-line-strong)'}
        strokeWidth={1}
        strokeDasharray={dotted ? '1 3' : undefined}
        opacity={dim ? 0.35 : 1}
      />
    ));
  };
  return (
    <div
      ref={ref}
      data-mini-strip=""
      role={interactive ? 'group' : 'img'}
      aria-label={
        interactive
          ? all
            ? 'Goals, cards and substitutions'
            : 'Goals and red cards'
          : marks.map(({ r }) => markLabel(r)).join('; ')
      }
      style={{ position: 'relative', height: H }}
    >
      {(['home', 'away'] as const).map((side) => {
        const src = crestOf(side);
        return src ? (
          <img
            key={side}
            src={src}
            alt=""
            style={{
              position: 'absolute',
              left: 0,
              top: (side === 'home' ? LY - 10 : LY + 10) - crest / 2,
              width: crest,
              height: crest,
              objectFit: 'contain',
            }}
          />
        ) : null;
      })}
      <svg
        width={width}
        height={H}
        viewBox={`0 0 ${width} ${H}`}
        aria-hidden={!interactive}
        style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}
      >
        {segs.map((g, i) =>
          page ? (
            <g key={i}>{line(g.start, g.endReach)}</g>
          ) : (
            <g key={i}>
              {line(g.start, g.end)}
              {g.endReach > g.end ? line(g.end, g.endReach, true) : null}
            </g>
          )
        )}
        {segs.map((g, i) => (
          <line
            key={i}
            x1={g.end}
            x2={g.end}
            y1={LY - 3}
            y2={LY + 3}
            stroke="var(--btl-block-ink-4)"
          />
        ))}
        {segs
          .map((g, i) => [g.end, ["45'", "90'", "105'", "120'"][i]!] as const)
          .filter(([x]) => nowX === undefined || Math.abs((x as number) - nowX) > 20)
          .map(([x, t]) => (
            <text
              key={t as string}
              x={x as number}
              y={H - 4}
              textAnchor={(x as number) > span - 12 ? 'end' : 'middle'}
              fontFamily={skin.fontSans}
              fontSize={11}
              fill="var(--btl-block-ink-3)"
            >
              {t}
            </text>
          ))}
        {nowX !== undefined ? (
          <g data-live-marker="" data-live-x={Math.round(nowX)}>
            <line
              x1={nowX}
              x2={nowX}
              y1={LY - 16}
              y2={LY + 16}
              stroke="var(--btl-block-ink-1)"
              strokeWidth={1.5}
            />
            <text
              x={nowX}
              y={H - 4}
              textAnchor="middle"
              fontFamily={skin.fontSans}
              fontSize={11}
              fontWeight={700}
              fill="var(--btl-block-ink-1)"
            >
              {nowText}
            </text>
          </g>
        ) : null}
        {[...marks]
          .sort((a, b) => Number(b.quiet) - Number(a.quiet))
          .map(({ r, index, px, y, quiet }) => {
            const on = hl.active === index;
            const shape = quiet ? (
              <QuietMark kind={r.kind} x={px} y={y} />
            ) : r.kind === 'red' ? (
              <rect
                x={px - 3}
                y={y - 4.5}
                width={6}
                height={9}
                rx={1}
                fill="var(--btl-block-card-red)"
              />
            ) : r.kind === 'og' ? (
              <circle
                cx={px}
                cy={y}
                r={4}
                fill="none"
                stroke="var(--btl-block-ink-1)"
                strokeWidth={1.5}
              />
            ) : (
              <circle cx={px} cy={y} r={4.5} fill="var(--btl-block-ink-1)" />
            );
            if (!interactive) return <g key={index}>{shape}</g>;
            return (
              <g
                key={index}
                role="button"
                tabIndex={0}
                aria-label={markLabel(r)}
                data-strip-mark={index}
                onMouseEnter={() => hl.setActive(index)}
                onMouseLeave={() => hl.setActive(undefined)}
                onFocus={() => hl.setActive(index)}
                onBlur={() => hl.setActive(undefined)}
                onClick={() => hl.setActive(index)}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <circle cx={px} cy={y} r={quiet ? 7 : 11} fill="transparent" />
                {on ? (
                  <circle
                    cx={px}
                    cy={y}
                    r={quiet ? 6 : 8}
                    fill="none"
                    stroke="var(--btl-block-ink-3)"
                    strokeWidth={1}
                  />
                ) : null}
                {shape}
              </g>
            );
          })}
      </svg>
    </div>
  );
}

/**
 * The strip's quiet marks, well under a goal's dot: a yellow card 4x6, the two
 * substitution arrows 7px wide in ink 3, a VAR check a small outlined screen.
 */
function QuietMark({ kind, x, y }: { kind: TimelineRow['kind']; x: number; y: number }) {
  if (kind === 'yellow')
    return (
      <rect x={x - 2} y={y - 3} width={4} height={6} rx={0.8} fill="var(--btl-block-card-yellow)" />
    );
  if (kind === 'sub')
    return (
      <path
        data-strip-quiet="sub"
        d={`M${x - 3.5} ${y - 1.6}H${x + 3.5}M${x + 1.6} ${y - 3.4}L${x + 3.5} ${y - 1.6}L${x + 1.6} ${y + 0.2}M${x + 3.5} ${y + 1.6}H${x - 3.5}M${x - 1.6} ${y - 0.2}L${x - 3.5} ${y + 1.6}L${x - 1.6} ${y + 3.4}`}
        fill="none"
        stroke="var(--btl-block-ink-3)"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  return (
    <rect
      data-strip-quiet="var"
      x={x - 3.5}
      y={y - 2.5}
      width={7}
      height={5}
      rx={1}
      fill="none"
      stroke="var(--btl-block-ink-3)"
      strokeWidth={1}
    />
  );
}

/** On the wide page the halves are told apart by one hairline, not a rule on every row. */
function halfBreak(first: boolean): CSSProperties | undefined {
  return first ? undefined : { borderTop: '1px solid var(--btl-block-line)', paddingTop: 20 };
}

function EventList({
  model,
  match,
  hl,
  interactive,
  page,
}: {
  model: TimelineModel;
  match: GameBlockMatchJson | undefined;
  hl: Highlight;
  interactive: boolean;
  page: PageOptions;
}) {
  const { narrow } = useBlockLayout();
  const word = useWordStyle();
  // The icon column is as wide as the row's text is tall, so a glyph sits
  // at the size of the name beside it and the names line up down the list.
  const iconSize = page.icons ? Math.round(Number(word.fontSize) || 16) : 0;
  const phases = [...new Set(model.rows.map((r) => r.phase))];
  if (page.newest) phases.reverse();
  const shootout = page.newest ? [...model.shootout].reverse() : model.shootout;
  const spine = page.bare && !narrow;
  const cols = `${narrow ? 44 : 56}px ${page.icons ? `${iconSize}px ` : ''}16px 24px minmax(0, 1fr) auto`;
  const shootoutSection =
    shootout.length > 0 ? (
      <section data-timeline-shootout="" style={spine ? halfBreak(!!page.newest) : undefined}>
        <SectionHeading quiet={spine} align={spine ? 'center' : undefined}>
          {SHOOTOUT_LABEL}
        </SectionHeading>
        <Rows label={SHOOTOUT_LABEL}>
          {shootout.map((k, i) => (
            <EventRow
              key={`kick-${k.order}`}
              r={kickRow(k)}
              kick={k}
              match={match}
              cols={cols}
              last={i === shootout.length - 1}
              active={false}
              onActive={() => {}}
              interactive={interactive}
              strong={page.bare}
              iconSize={iconSize}
              spine={spine}
            />
          ))}
        </Rows>
      </section>
    ) : null;
  return (
    <div style={{ display: 'grid', rowGap: spine ? 20 : 24 }}>
      {page.newest ? shootoutSection : null}
      {phases.map((p, n) => {
        const rows = model.rows.map((r, index) => ({ r, index })).filter(({ r }) => r.phase === p);
        if (page.newest) rows.reverse();
        return (
          <section
            key={p}
            style={spine ? halfBreak(n === 0 && !(page.newest && shootout.length > 0)) : undefined}
          >
            <SectionHeading quiet={spine} align={spine ? 'center' : undefined}>
              {PHASE_LABEL[p]}
            </SectionHeading>
            <Rows label={PHASE_LABEL[p]}>
              {rows.map(({ r, index }, i) => (
                <EventRow
                  key={index}
                  r={r}
                  match={match}
                  cols={cols}
                  last={i === rows.length - 1}
                  active={hl.active === index}
                  onActive={(on) => hl.setActive(on ? index : undefined)}
                  interactive={interactive}
                  strong={page.bare}
                  iconSize={iconSize}
                  spine={spine}
                />
              ))}
            </Rows>
          </section>
        );
      })}
      {page.newest ? null : shootoutSection}
    </div>
  );
}

/** A kick as a list row: the side and taker, with no minute or match score. */
function kickRow(k: ShootoutKick): TimelineRow {
  return {
    kind: k.scored ? 'pen' : 'penmiss',
    side: k.side,
    minute: '',
    base: 120,
    added: 0,
    phase: 4,
    player: k.player,
  };
}

function EventRow({
  r,
  kick,
  match,
  cols,
  last,
  active,
  onActive,
  interactive,
  strong,
  iconSize,
  spine,
}: {
  r: TimelineRow;
  /** A shootout kick: its number leads, "Scored" or "Missed", the shootout score. */
  kick?: ShootoutKick;
  match: GameBlockMatchJson | undefined;
  cols: string;
  last: boolean;
  active: boolean;
  onActive: (on: boolean) => void;
  interactive: boolean;
  /** A page: the minute and the how-line in ink 1 and 2, not the grey ink 3. */
  strong?: boolean;
  /** The icon column's width and the glyph's size; 0 draws no icons. */
  iconSize: number;
  /** The wide page's layout: home left, away right of a column of minutes. */
  spine?: boolean;
}) {
  const { narrow } = useBlockLayout();
  const skin = useBlockSkin();
  const scale = useBlockScale();
  const word = useWordStyle();
  const how = kick ? (kick.scored ? 'Scored' : 'Missed') : howLine(r);
  const headshot = <Headshot player={r.player} fallback={teamCrestSrc(match?.[r.side]?.team)} />;
  const score = kick ? kick.score : r.score;
  const team = match?.[r.side]?.team;
  const href =
    interactive && r.player?.id
      ? playerPagePath({
          id: r.player.id,
          name: r.player.name ?? '',
          url: r.player.url,
        })
      : undefined;
  const nameColor = href && active ? 'var(--btl-block-subject)' : 'var(--btl-block-ink-1)';
  const minute = kick ? String(kick.order) : r.minute ? `${r.minute}'` : '';
  const iconEl =
    iconSize > 0 ? (
      <span role="cell" style={{ display: 'flex', alignItems: 'center' }}>
        <EventIcon kind={eventIconKind(r)} size={iconSize} />
      </span>
    ) : null;
  const nameEl = (
    <span
      style={{
        ...word,
        color: nameColor,
        transition: 'color 120ms ease',
        lineHeight: 1.25,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: 'flex',
        alignItems: 'center',
        maxWidth: '100%',
      }}
    >
      {r.player ? shortName(r.player) : r.kind === 'var' ? 'VAR' : 'Goal'}
      {iconSize === 0 && (r.kind === 'red' || r.kind === 'yellow') ? (
        <i
          aria-hidden
          style={{
            display: 'inline-block',
            width: 7,
            height: 10,
            borderRadius: 1,
            marginLeft: 8,
            background:
              r.kind === 'yellow' ? 'var(--btl-block-card-yellow)' : 'var(--btl-block-card-red)',
          }}
        />
      ) : null}
    </span>
  );
  const howEl = how ? (
    <span
      style={{
        fontFamily: skin.fontSans,
        fontSize: scale.small,
        color: strong ? 'var(--btl-block-ink-2)' : 'var(--btl-block-ink-3)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '100%',
      }}
    >
      {iconSize > 0 && !kick && r.kind === 'goal' && r.assist ? (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            maxWidth: '100%',
          }}
        >
          <AssistIcon size={Math.round(scale.small)} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <span style={VISUALLY_HIDDEN}>Assist </span>
            {how.replace(/^Assist /, '')}
          </span>
        </span>
      ) : (
        how
      )}
    </span>
  ) : null;
  const rowEvents = {
    'data-timeline-row': !kick && isGoalRow(r) ? '' : undefined,
    'data-timeline-kick': kick ? (kick.scored ? 'scored' : 'missed') : undefined,
    'data-timeline-active': active ? '' : undefined,
  } as const;
  const row = spine ? (
    // The wide page: home on the left, away on the right of a centre column of
    // minutes, so the list reads as the match did. One fixed row height, no rule
    // between rows; the running score sits beside the minute, on the scorer's side.
    <Row
      cols="minmax(0, 1fr) 48px 64px 48px minmax(0, 1fr)"
      last
      style={{
        minHeight: 52,
        padding: '5px 0',
        boxSizing: 'border-box',
        borderRadius: 6,
        background: active ? 'var(--btl-block-line)' : undefined,
        transition: 'background 120ms ease',
      }}
      {...rowEvents}
    >
      {r.side === 'home' ? (
        <SpineSide home icon={iconEl} head={headshot} name={nameEl} how={howEl} />
      ) : (
        <span role="cell" />
      )}
      {r.side === 'home' && score ? (
        <NumCell align="right">{`${score[0]}-${score[1]}`}</NumCell>
      ) : (
        <span role="cell" />
      )}
      <LabelCell
        align="center"
        style={{
          color: 'var(--btl-block-ink-1)',
          fontSize: scale.number,
          fontWeight: 600,
        }}
      >
        {minute}
      </LabelCell>
      {r.side === 'away' && score ? (
        <NumCell align="left">{`${score[0]}-${score[1]}`}</NumCell>
      ) : (
        <span role="cell" />
      )}
      {r.side === 'away' ? (
        <SpineSide icon={iconEl} head={headshot} name={nameEl} how={howEl} />
      ) : (
        <span role="cell" />
      )}
    </Row>
  ) : (
    <Row
      cols={cols}
      last={last}
      style={{
        padding: '7px 0',
        boxSizing: 'border-box',
        background: active ? 'var(--btl-block-line)' : undefined,
        transition: 'background 120ms ease',
      }}
      {...rowEvents}
    >
      <LabelCell style={strong ? { color: 'var(--btl-block-ink-1)' } : undefined}>
        {minute}
      </LabelCell>
      {iconEl}
      <CrestCell src={teamCrestSrc(team)} />
      {headshot}
      <span
        style={{
          minWidth: 0,
          display: 'flex',
          flexDirection: narrow ? 'column' : 'row',
          alignItems: narrow ? 'flex-start' : 'baseline',
          columnGap: 12,
        }}
      >
        {nameEl}
        {howEl}
      </span>
      {score ? <NumCell>{`${score[0]}-${score[1]}`}</NumCell> : <span />}
    </Row>
  );
  if (!interactive) return row;
  const events = {
    onMouseEnter: () => onActive(true),
    onMouseLeave: () => onActive(false),
    onFocus: () => onActive(true),
    onBlur: () => onActive(false),
  };
  return href ? (
    <a
      href={href}
      data-timeline-link=""
      {...events}
      style={{ color: 'inherit', textDecoration: 'none', display: 'block' }}
    >
      {row}
    </a>
  ) : (
    <div {...events}>{row}</div>
  );
}

/**
 * One side of a spine row: the glyph, headshot, name and how-line, in that order
 * out from the minute. The home side runs right to left, so the two mirror.
 */
function SpineSide({
  home,
  icon,
  head,
  name,
  how,
}: {
  home?: boolean;
  icon: ReactNode;
  head: ReactNode;
  name: ReactNode;
  how: ReactNode;
}) {
  return (
    <span
      role="cell"
      style={{
        minWidth: 0,
        display: 'flex',
        flexDirection: home ? 'row-reverse' : 'row',
        alignItems: 'center',
        gap: 10,
        justifyContent: 'flex-start',
      }}
    >
      {icon}
      {head}
      <span
        style={{
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: home ? 'flex-end' : 'flex-start',
          textAlign: home ? 'right' : 'left',
        }}
      >
        {name}
        {how}
      </span>
    </span>
  );
}

/** The player's headshot, small and round; the club's crest when there is none. */
function Headshot({ player, fallback }: { player: TimelineRow['player']; fallback?: string }) {
  const mediaBase = useMediaBase();
  const head =
    resolveMediaSrc(player?.imageUrl, mediaBase) ??
    (player?.id ? playerHeadshotUrl(mediaBase, player.id) : undefined);
  const crest = resolveMediaSrc(fallback, mediaBase);
  const [failed, setFailed] = useState(false);
  const src = !failed && head ? head : crest;
  const round = !failed && !!head;
  return (
    <span role="cell" style={{ display: 'flex', alignItems: 'center' }}>
      {src ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          style={{
            width: 24,
            height: 24,
            borderRadius: round ? '50%' : 0,
            objectFit: round ? 'cover' : 'contain',
            objectPosition: 'top',
            background: round ? 'var(--btl-block-track)' : 'transparent',
          }}
        />
      ) : null}
    </span>
  );
}
