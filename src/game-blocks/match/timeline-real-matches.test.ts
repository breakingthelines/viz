import { describe, expect, it } from 'vitest';
import type { GameBlockConfig } from '../types';
import { timelineModel } from '../parts/timeline-model';
import { config, render, text } from '../parts/team-league-match-test-kit';
import { placeMarks, stripSegments, stripX } from './timeline';
import type { MatchTimelineDataJson } from './types';
import riyadh from './fixtures/al-riyadh-al-ittihad.json';
import final from './fixtures/world-cup-final-2022.json';

/**
 * Two real matches as the live match page maps them (read from the live page,
 * 18 Dec 2026): Al-Riyadh 0-2 Al-Ittihad, whose second half has only yellow
 * cards, substitutions and VAR checks, and the 2022 World Cup final,
 * Argentina 3-3 France (4-2 on penalties): a penalty before the break, extra
 * time in two halves with goals in the second, and a shootout.
 */
const RIYADH = riyadh as MatchTimelineDataJson;
const FINAL = final as MatchTimelineDataJson;

const page = (data: MatchTimelineDataJson, extra: Record<string, string>): GameBlockConfig => {
  const c = config('match-timeline');
  return { ...c, data, options: { ...c.options, extra } } as GameBlockConfig;
};
const marksOf = (data: MatchTimelineDataJson, all: boolean, width = 800) => {
  const m = timelineModel(data, { events: all ? 'all' : 'key' });
  const et = m.extraTime ? m.reachEt : undefined;
  return {
    m,
    et,
    placed: placeMarks(
      m.rows.map((r, index) => ({ r, index, x: stripX(r, m.reach, width, 30, 8, et) })),
      all
    ),
  };
};

describe('Al-Riyadh v Al-Ittihad: a second half with no goals or reds', () => {
  it('keeps every second-half row with its heading in page mode', () => {
    const m = timelineModel(RIYADH, { events: 'all' });
    expect(m.rows.filter((r) => r.phase === 2).length).toBe(13);
    const t = text(render(page(RIYADH, { chrome: 'none', events: 'all' })));
    expect(t).toContain('First half');
    expect(t).toContain('Second half');
    for (const n of ['Al-Julaydan', 'Ilenikhena', 'Lopy', 'Qasim', 'Mensah'])
      expect(t).toContain(n);
  });

  it('puts the second half on the strip: cards, subs and VAR, goals and reds unmoved', () => {
    const { placed } = marksOf(RIYADH, true);
    const second = placed.filter((p) => p.r.phase === 2);
    expect(second.length).toBe(13);
    expect(second.every((p) => p.quiet)).toBe(true);
    const key = marksOf(RIYADH, false).placed;
    expect(key.map((p) => p.r.kind)).toEqual(['goal', 'red', 'goal']);
    // Marks sharing a lane and level are never closer than a quiet mark is wide.
    for (const a of placed)
      for (const b of placed)
        if (a !== b && a.r.side === b.r.side && a.level === b.level)
          expect(Math.abs(a.x - b.x)).toBeGreaterThanOrEqual(8);
  });
});

describe('Argentina v France, 2022 World Cup final: extra time and a shootout', () => {
  const m = timelineModel(FINAL, { events: 'all' });

  it('lists the four phases in order, then the shootout, each with its heading', () => {
    expect([...new Set(m.rows.map((r) => r.phase))]).toEqual([1, 2, 3, 4]);
    expect(m.extraTime).toBe(true);
    expect(m.shootout.map((k) => k.score.join('-'))).toEqual([
      '0-1',
      '1-1',
      '1-1',
      '2-1',
      '2-1',
      '3-1',
      '3-2',
      '4-2',
    ]);
    const t = text(render(page(FINAL, { chrome: 'none', events: 'all' })));
    const at = [
      'First half',
      'Second half',
      'Extra time, first half',
      'Extra time, second half',
      'Penalty shootout',
    ].map((h) => t.indexOf(h));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('counts a penalty in play as a goal and the shootout kicks as no goals', () => {
    expect(
      m.rows.filter((r) => r.kind === 'pen').map((r) => `${r.minute} ${r.player?.name}`)
    ).toEqual(['23 Messi', '80 Mbappé', '118 Mbappé']);
    expect(m.rows.filter((r) => r.score).map((r) => r.score!.join('-'))).toEqual([
      '1-0',
      '2-0',
      '2-1',
      '2-2',
      '3-2',
      '3-3',
    ]);
  });

  it('lays the strip out in four halves and marks the extra-time goals', () => {
    const { placed, et } = marksOf(FINAL, true);
    const segs = stripSegments(m.reach, 800, 30, 8, et);
    expect(segs).toHaveLength(4);
    for (let i = 1; i < 4; i++) expect(segs[i]!.start).toBeGreaterThan(segs[i - 1]!.endReach);
    expect(segs[3]!.endReach).toBeCloseTo(800);
    const goals = placed.filter((p) => !p.quiet);
    const et2 = goals.filter((p) => p.r.phase === 4);
    expect(et2.map((p) => p.r.player?.name)).toEqual(['Messi', 'Mbappé']);
    for (const p of et2) {
      expect(p.x).toBeGreaterThan(segs[3]!.start);
      expect(p.x).toBeLessThanOrEqual(segs[3]!.endReach);
    }
    // x runs in match order across all four halves.
    const xs = placed.map((p) => p.x);
    expect([...xs].sort((a, b) => a - b).map((x) => Math.round(x))).toEqual(
      [...placed]
        .sort((a, b) => a.r.phase - b.r.phase || a.r.base - b.r.base || a.r.added - b.r.added)
        .map((p) => Math.round(p.x))
        .sort((a, b) => a - b)
    );
    // No shootout kick is drawn: every mark is a row, and no row is a kick.
    expect(placed.length).toBe(m.rows.length);
  });

  it('keeps a two-half match laid out as before when there is no extra time', () => {
    const r = timelineModel(RIYADH, { events: 'all' });
    expect(stripSegments(r.reach, 800, 30, 8)).toHaveLength(2);
    expect(stripX({ base: 45, added: 0, phase: 1 }, [0, 0], 680, 30, 8)).toBeCloseTo(
      30 + ((680 - 30 - 8) / 90) * 45
    );
  });

  it('lists newest first while live: shootout, then extra time second half back to the first half', () => {
    const t = text(
      render(page(FINAL, { chrome: 'none', events: 'all', order: 'newest', liveMinute: '120' }))
    );
    const at = [
      'Penalty shootout',
      'Extra time, second half',
      'Extra time, first half',
      'Second half',
      'First half',
    ].map((h) => t.indexOf(h));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(t.indexOf('Montiel')).toBeLessThan(t.indexOf('Tchouaméni'));
  });
});
