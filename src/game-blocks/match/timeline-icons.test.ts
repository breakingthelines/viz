import { describe, expect, it } from 'vitest';
import type { GameBlockConfig } from '../types';
import { eventIconKind, type EventIconKind } from '../parts/event-icons';
import { timelineModel } from '../parts/timeline-model';
import { config, render } from '../parts/team-league-match-test-kit';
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

/** One of each kind of row, in minute order. */
const everyKind: MatchTimelineDataJson = {
  match: {
    home: { team: { id: 'h', name: 'Arsenal' }, score: 2 },
    away: { team: { id: 'a', name: 'Real Madrid' }, score: 1 },
  },
  events: [
    ev('8', 'KIND_GOAL', A, 'Mbappe'),
    ev('17', 'KIND_PENALTY_GOAL', H, 'Odegaard'),
    ev('23', 'KIND_MISSED_PENALTY', A, 'Vinicius'),
    ev('31', 'KIND_OWN_GOAL', A, 'Diomande'),
    ev('38', 'KIND_YELLOW_CARD', H, 'Rice', undefined, 'Foul'),
    ev('44', 'KIND_VAR', A, undefined, undefined, 'Goal cancelled'),
    ev('46', 'KIND_SUBSTITUTION', H, 'Gyokeres', 'Guimaraes'),
    ev('58', 'KIND_RED_CARD', H, 'Saliba', undefined, 'Red card'),
    ev('71', 'KIND_RED_CARD', A, 'Tchouameni', undefined, 'Second yellow'),
  ],
};

const withAssist: MatchTimelineDataJson = {
  ...everyKind,
  events: [ev('8', 'KIND_GOAL', A, 'Mbappe', 'Diomande'), ev('9', 'KIND_GOAL', H, 'Saka')],
};

const page = (extra: Record<string, string>, data = everyKind): GameBlockConfig => {
  const c = config('match-timeline');
  return { ...c, data, options: { ...c.options, extra } } as GameBlockConfig;
};
const PAGE = { chrome: 'none', events: 'all' };
const icons = (html: string) =>
  [...html.matchAll(/data-event-icon="([a-z-]+)"/g)].map((m) => m[1] as string);

describe('timeline row icons', () => {
  it('maps each kind of row to its own icon', () => {
    const rows = timelineModel(everyKind, { events: 'all' }).rows;
    expect(rows.map((r) => eventIconKind(r))).toEqual<EventIconKind[]>([
      'goal',
      'penalty',
      'missed-penalty',
      'own-goal',
      'yellow-card',
      'var',
      'substitution',
      'red-card',
      'second-yellow',
    ]);
  });

  it('draws one icon per row on a page, in row order', () => {
    expect(icons(render(page(PAGE)))).toEqual([
      'goal',
      'penalty',
      'missed-penalty',
      'own-goal',
      'yellow-card',
      'var',
      'substitution',
      'red-card',
      'second-yellow',
    ]);
  });

  it.each([
    ['goal', 'path'],
    ['penalty', 'path'],
    ['own-goal', 'circle'],
    ['missed-penalty', 'mask'],
    ['yellow-card', 'rect'],
    ['red-card', 'rect'],
    ['second-yellow', 'mask'],
    ['substitution', 'path'],
    ['var', 'path'],
  ])('the %s icon is a drawn glyph (%s)', (kind, shape) => {
    const html = render(page(PAGE));
    const svg = html.match(new RegExp(`<svg[^>]*data-event-icon="${kind}".*?</svg>`))?.[0] ?? '';
    expect(svg).toContain(`<${shape}`);
    expect(svg).toContain('aria-hidden="true"');
  });

  it('colours the cards yellow, red and yellow plus red', () => {
    const html = render(page(PAGE));
    const get = (k: string) =>
      html.match(new RegExp(`<svg[^>]*data-event-icon="${k}".*?</svg>`))![0];
    expect(get('yellow-card')).toContain('--btl-block-card-yellow');
    expect(get('yellow-card')).not.toContain('--btl-block-card-red');
    expect(get('red-card')).toContain('--btl-block-card-red');
    expect(get('second-yellow')).toContain('--btl-block-card-yellow');
    expect(get('second-yellow')).toContain('--btl-block-card-red');
  });

  it('draws an own goal outlined and a missed penalty struck through', () => {
    const html = render(page(PAGE));
    const og = html.match(/<svg[^>]*data-event-icon="own-goal".*?<\/svg>/)![0];
    expect(og).toContain('fill="none"');
    const miss = html.match(/<svg[^>]*data-event-icon="missed-penalty".*?<\/svg>/)![0];
    expect(miss).toContain('--btl-block-ink-3');
    expect(miss).toContain('stroke-linecap="round"');
  });

  it('puts a pass arrow before the assister, with no visible "Assist" word, only with icons', () => {
    const on = render(page(PAGE, withAssist));
    expect(icons(on)).toEqual(['goal', 'assist', 'goal']);
    // The word is there for screen readers, in visually hidden text.
    expect(on).toMatch(/<span style="[^"]*clip:rect\(0 0 0 0\)[^"]*">Assist <\/span>Diomande/);
    // Strip that hidden span and no "Assist" is left to see.
    expect(on.replace(/<span style="[^"]*clip:[^"]*">Assist <\/span>/g, '')).not.toContain(
      'Assist'
    );
    const off = render(page({ chrome: 'none', icons: 'off' }, withAssist));
    expect(off).toContain('Assist Diomande');
    expect(icons(render(page({ chrome: 'none', icons: 'off' }, withAssist)))).toEqual([]);
  });

  it('keeps an icon column of one width on every row, so names align', () => {
    const html = render(page(PAGE));
    const cols = [...html.matchAll(/grid-template-columns:([^;"]+)/g)].map((m) => m[1]);
    expect(new Set(cols).size).toBe(1);
    expect(cols[0]).toMatch(/^\d+px \d+px 16px 24px /);
    // Every row has the cell: the icons and the rows match one for one.
    expect(html.match(/data-timeline-row|data-timeline-kick/g)?.length ?? 0).toBeGreaterThan(0);
    expect(icons(html)).toHaveLength(timelineModel(everyKind, { events: 'all' }).rows.length);
  });

  it('replaces the inline card chip with the icon', () => {
    const html = render(page(PAGE));
    expect(html).not.toMatch(/<i aria-hidden/);
    const off = render(page({ ...PAGE, icons: 'off' }));
    expect(off).toMatch(/<i aria-hidden/);
    expect(icons(off)).toEqual([]);
  });

  it('draws none in the article and share-card look, and all of them when asked', () => {
    expect(icons(render(page({})))).toEqual([]);
    expect(icons(render(page({ events: 'all' })))).toEqual([]);
    const on = icons(render(page({ icons: 'on' })));
    expect(on).toEqual([
      'goal',
      'penalty',
      'missed-penalty',
      'own-goal',
      'red-card',
      'second-yellow',
    ]);
  });

  it('draws icons for the penalty shootout kicks', () => {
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
    expect(icons(render(page({ chrome: 'none' }, data)))).toEqual([
      'goal',
      'goal',
      'penalty',
      'missed-penalty',
    ]);
  });
});
