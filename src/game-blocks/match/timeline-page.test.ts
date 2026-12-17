import { describe, expect, it } from 'vitest';
import type { GameBlockConfig } from '../types';
import { liveClock, timelineModel, howLine } from '../parts/timeline-model';
import { config, render, text } from '../parts/team-league-match-test-kit';
import { stripX } from './timeline';
import type { GameBlockMatchEventJson, MatchTimelineDataJson } from './types';

const H = 'GAME_BLOCK_SIDE_HOME' as const;
const A = 'GAME_BLOCK_SIDE_AWAY' as const;
const ref = (n: string) => ({ id: n, name: n });
const ev = (
  minute: string,
  kind: GameBlockMatchEventJson['kind'],
  side: typeof H | typeof A,
  player?: string,
  related?: string,
  detail?: string
): GameBlockMatchEventJson => ({
  minute,
  kind,
  side,
  player: player ? ref(player) : undefined,
  relatedPlayer: related ? ref(related) : undefined,
  detail,
});

const finished: MatchTimelineDataJson = {
  match: {
    home: { team: { id: 'h', name: 'Arsenal' }, score: 2 },
    away: { team: { id: 'a', name: 'Real Madrid' }, score: 1 },
  },
  events: [
    ev('10', 'KIND_GOAL', H, 'Bukayo Saka', 'Martin Odegaard'),
    ev('30', 'KIND_YELLOW_CARD', A, 'Aurelien Tchouameni', undefined, 'Foul'),
    ev('45+3', 'KIND_GOAL', A, 'Vinicius Junior'),
    ev('60', 'KIND_SUBSTITUTION', H, 'Gabriel Martinelli', 'Leandro Trossard'),
    ev('61', 'KIND_VAR', A, undefined, undefined, 'Goal cancelled'),
    ev('75', 'KIND_GOAL', H, 'Kai Havertz'),
  ],
};

const page = (extra: Record<string, string>, data = finished): GameBlockConfig => {
  const c = config('match-timeline');
  return { ...c, data, options: { ...c.options, extra } } as GameBlockConfig;
};
const order = (t: string, names: string[]) => names.map((n) => t.indexOf(n));

describe('match page timeline', () => {
  it('keeps goals and reds by default and adds yellow, sub and VAR rows with "all"', () => {
    const key = timelineModel(finished);
    expect(key.rows.map((r) => r.kind)).toEqual(['goal', 'goal', 'goal']);
    const all = timelineModel(finished, { events: 'all' });
    expect(all.rows.map((r) => r.kind)).toEqual(['goal', 'yellow', 'goal', 'sub', 'var', 'goal']);
    expect(all.rows.map((r) => howLine(r))).toEqual([
      'Assist Odegaard',
      'Foul',
      '',
      'For Trossard',
      'Goal cancelled',
      '',
    ]);
    // Non-goal rows carry no running score; goals still count only goals.
    expect(all.rows.filter((r) => r.score).map((r) => r.score!.join('-'))).toEqual([
      '1-0',
      '1-1',
      '2-1',
    ]);
  });

  it('folds a yellow into the red for the same player in the same minute', () => {
    const m = timelineModel(
      {
        ...finished,
        events: [
          ev('80', 'KIND_YELLOW_CARD', H, 'Declan Rice'),
          ev('80', 'KIND_RED_CARD', H, 'Declan Rice'),
        ],
      },
      { events: 'all' }
    );
    expect(m.rows.map((r) => r.kind)).toEqual(['red']);
  });

  it('draws the default block unchanged: title, big score, no extra rows', () => {
    const t = text(render(page({})));
    expect(t).toContain('Arsenal v Real Madrid');
    expect(t).not.toContain('Foul');
    expect(t).not.toContain('For Trossard');
  });

  it('bare mode drops the title row and the big score but keeps the strip and list', () => {
    const html = render(page({ chrome: 'none', events: 'all' }));
    const t = text(html);
    expect(html).not.toContain('data-block-title');
    expect(html).not.toContain('data-block-anchor="hero"');
    expect(html).toContain('data-mini-strip');
    expect(t).toContain('First half');
    expect(t).toContain('Foul');
    expect(t).toContain('For Trossard');
    expect(t).toContain('Goal cancelled');
    expect(t).toContain('VAR');
  });

  it('lists oldest first by default and newest first when asked, halves reversed too', () => {
    const names = ['Saka', 'Tchouameni', 'Vinicius', 'Martinelli', 'Havertz'];
    const old = text(render(page({ chrome: 'none', events: 'all' })));
    const o = order(old, names);
    expect([...o].sort((a, b) => a - b)).toEqual(o);
    expect(old.indexOf('First half')).toBeLessThan(old.indexOf('Second half'));
    const nw = text(render(page({ chrome: 'none', events: 'all', order: 'newest' })));
    const n = order(nw, names);
    expect([...n].sort((a, b) => b - a)).toEqual(n);
    expect(nw.indexOf('Second half')).toBeLessThan(nw.indexOf('First half'));
  });

  it('puts a shootout first when newest first', () => {
    const data: MatchTimelineDataJson = {
      match: {
        home: { team: { id: 'h', name: 'Argentina' }, score: 1, penalties: 1 },
        away: { team: { id: 'a', name: 'France' }, score: 1, penalties: 0 },
      },
      events: [
        ev('36', 'KIND_GOAL', H, 'Di Maria'),
        ev('108', 'KIND_GOAL', A, 'Mbappe'),
        ev('120+1', 'KIND_PENALTY_GOAL', H, 'Messi', undefined, 'Penalty shootout'),
        ev('120+2', 'KIND_MISSED_PENALTY', A, 'Coman', undefined, 'Penalty shootout'),
      ],
    };
    const t = text(render(page({ chrome: 'none', order: 'newest' }, data)));
    expect(t.indexOf('Penalty shootout')).toBeLessThan(t.indexOf('Extra time'));
    expect(t.indexOf('Extra time, first half')).toBeLessThan(t.indexOf('First half'));
  });

  it('an extra-time match keeps its four phases in order', () => {
    const data: MatchTimelineDataJson = {
      match: {
        home: { team: { id: 'h', name: 'Argentina' }, score: 2 },
        away: { team: { id: 'a', name: 'France' }, score: 2 },
      },
      events: [
        ev('23', 'KIND_GOAL', H, 'Messi'),
        ev('80', 'KIND_GOAL', A, 'Mbappe'),
        ev('100', 'KIND_GOAL', H, 'Lautaro'),
        ev('110', 'KIND_GOAL', A, 'Kolo'),
      ],
    };
    const t = text(render(page({ chrome: 'none' }, data)));
    const at = [
      'First half',
      'Second half',
      'Extra time, first half',
      'Extra time, second half',
    ].map((s) => t.indexOf(s));
    expect(at.every((x) => x >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
});

describe('live clock', () => {
  it('reads the minute and half time from extra', () => {
    expect(liveClock(undefined)).toBeUndefined();
    expect(liveClock({ liveMinute: '67' })).toEqual({
      base: 67,
      added: 0,
      phase: 2,
      paused: false,
    });
    expect(liveClock({ liveMinute: '45+2' })).toMatchObject({ base: 45, added: 2, phase: 1 });
    expect(liveClock({ livePhase: 'HT' })).toMatchObject({ base: 45, phase: 1, paused: true });
  });

  it('extends the stoppage run when the clock passes the announced time', () => {
    const base = timelineModel(finished);
    expect(base.reach).toEqual([3, 0]);
    const live = timelineModel(finished, { live: liveClock({ liveMinute: '90+4' }) });
    expect(live.reach).toEqual([3, 4]);
    const early = timelineModel(finished, { live: liveClock({ liveMinute: '45+1' }) });
    expect(early.reach).toEqual([3, 0]);
  });

  it('places the marker on the strip by minute', () => {
    const reach: [number, number] = [0, 0];
    const at = (m: string) => stripX(liveClock({ liveMinute: m })!, reach, 680, 30, 8);
    expect(at('45')).toBeCloseTo(30 + 45 * ((680 - 38) / 90));
    expect(at('67')).toBeGreaterThan(at('45'));
    expect(at('90')).toBeCloseTo(680, 0);
    expect(at('20')).toBeLessThan(at('45'));
    // Half time sits exactly at the 45' tick.
    expect(stripX(liveClock({ livePhase: 'HT' })!, reach, 680, 30, 8)).toBeCloseTo(at('45'));
  });

  it('draws the marker, its label and a dimmed remainder only when live', () => {
    const live = render(page({ chrome: 'none', liveMinute: '67' }));
    expect(live).toContain('data-live-marker');
    expect(text(live)).toContain("67'");
    expect(live).toContain('opacity="0.35"');
    const ht = render(page({ chrome: 'none', liveMinute: '45', livePhase: 'HT' }));
    expect(text(ht)).toContain('HT');
    expect(render(page({ chrome: 'none' }))).not.toContain('data-live-marker');
  });

  it('keeps the minute and how-line off the grey ink on a page only', () => {
    const pageHtml = render(page({ chrome: 'none' }));
    const article = render(page({}));
    expect(pageHtml).toMatch(/data-timeline-row[^>]*>.*?color:var\(--btl-block-ink-1\)/);
    expect(article).not.toMatch(/data-timeline-row[^>]*><span[^>]*ink-1/);
  });
});
