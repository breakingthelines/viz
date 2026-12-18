import { describe, expect, it } from 'vitest';
import type { GameBlockConfig } from '../types';
import { timelineModel, type TimelineRow } from '../parts/timeline-model';
import { config, render } from '../parts/team-league-match-test-kit';
import { placeMarks, stripX } from './timeline';
import type { GameBlockMatchEventJson, MatchTimelineDataJson } from './types';

const H = 'GAME_BLOCK_SIDE_HOME' as const;
const A = 'GAME_BLOCK_SIDE_AWAY' as const;
const ev = (
  minute: string,
  kind: GameBlockMatchEventJson['kind'],
  side: typeof H | typeof A,
  player?: string,
  related?: string
): GameBlockMatchEventJson => ({
  minute,
  kind,
  side,
  player: player ? { id: player, name: player } : undefined,
  relatedPlayer: related ? { id: related, name: related } : undefined,
});

const data: MatchTimelineDataJson = {
  match: {
    home: { team: { id: 'h', name: 'Arsenal' }, score: 1 },
    away: { team: { id: 'a', name: 'Real Madrid' }, score: 0 },
  },
  events: [
    ev('10', 'KIND_GOAL', H, 'Saka'),
    ev('10', 'KIND_YELLOW_CARD', H, 'Rice'),
    ev('10', 'KIND_SUBSTITUTION', H, 'Trossard', 'Havertz'),
    ev('10', 'KIND_SUBSTITUTION', H, 'Martinelli', 'Jesus'),
    ev('30', 'KIND_YELLOW_CARD', A, 'Tchouameni'),
    ev('50', 'KIND_RED_CARD', A, 'Rudiger'),
    ev('70', 'KIND_VAR', H, undefined),
  ],
};

const rowsOf = (events: 'key' | 'all') =>
  timelineModel(data, { events }).rows.map((r, index) => ({
    index,
    r,
    x: stripX(r, [0, 0], 800, 30, 8),
  }));

const page = (extra: Record<string, string>): GameBlockConfig => {
  const c = config('match-timeline');
  return { ...c, data, options: { ...c.options, extra } } as GameBlockConfig;
};

describe('strip marks', () => {
  it('draws goals and reds only without "all"', () => {
    const m = placeMarks(rowsOf('all'), false);
    expect(m.map((p) => p.r.kind)).toEqual(['goal', 'red']);
    expect(m.every((p) => !p.quiet && p.level === 0)).toBe(true);
  });

  it('adds yellow, substitution and VAR marks as quiet ones with "all"', () => {
    const m = placeMarks(rowsOf('all'), true);
    expect(
      m
        .filter((p) => p.quiet)
        .map((p) => p.r.kind)
        .sort()
    ).toEqual(['sub', 'sub', 'var', 'yellow', 'yellow']);
    expect(m.filter((p) => !p.quiet).map((p) => p.r.kind)).toEqual(['goal', 'red']);
  });

  it('keeps goals and reds on the lane and stacks quiet marks that share a minute', () => {
    const m = placeMarks(rowsOf('all'), true);
    const at10 = m.filter((p) => p.r.side === 'home' && p.r.minute === '10');
    expect(at10).toHaveLength(4);
    expect(at10.find((p) => !p.quiet)!.level).toBe(0);
    // No two marks in one lane and level sit closer than a quiet mark is wide.
    for (const a of m)
      for (const b of m)
        if (a !== b && a.r.side === b.r.side && a.level === b.level)
          expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(8);
    expect(Math.max(...at10.map((p) => p.level))).toBe(3);
  });

  it('never moves a goal for a quiet mark and keeps the rows order', () => {
    const lead = placeMarks(rowsOf('all'), false);
    const all = placeMarks(rowsOf('all'), true);
    for (const l of lead) expect(all.find((p) => p.index === l.index)!.x).toBe(l.x);
    expect(all.map((p) => p.index)).toEqual([...all.map((p) => p.index)].sort((a, b) => a - b));
  });

  it('draws extra-time marks too', () => {
    const row = {
      kind: 'yellow',
      side: 'home',
      minute: '100',
      base: 100,
      added: 0,
      phase: 3,
    } as TimelineRow;
    expect(placeMarks([{ index: 0, r: row, x: 500 }], true).map((p) => p.x)).toEqual([500]);
  });

  it('renders a link to the row for each mark, quiet ones too, only on a page', () => {
    const marks = (html: string) => (html.match(/data-strip-mark=/g) ?? []).length;
    expect(marks(render(page({ chrome: 'none', events: 'all' })))).toBe(7);
    expect(marks(render(page({ chrome: 'none' })))).toBe(2);
    expect(marks(render(page({ events: 'all' })))).toBe(7);
  });
});
