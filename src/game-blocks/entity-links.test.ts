import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PLAYER_EXAMPLES } from './fixtures/player';
import { TEAM_LEAGUE_MATCH_EXAMPLES } from './fixtures/team-league-match';
import { gatedValuesFromJson, toGameBlockConfig } from './to-config';
import type { GameBlockDensity, GameBlockJson } from './types';
import { GameBlockValuesProvider } from './values';
import { GameBlockView } from './view';

/**
 * Every name a block draws opens its BTL page when the block carries the
 * page's url: refs (player, team, competition, manager), the subject card,
 * and a match's own url. Plain text when there is none, and on a picker tile.
 */

const LINK = 'data-slot="block-entity-link"';

/** The block with a url on every ref, match and subject card in its data. */
function withUrls(value: unknown, key = ''): unknown {
  if (Array.isArray(value)) return value.map((v) => withUrls(v, key));
  if (!value || typeof value !== 'object') return value;
  const o = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) out[k] = withUrls(v, k);
  if (typeof o.gameId === 'string' && !('url' in o)) out.url = `/game/football/${o.gameId}/a-v-b`;
  else if (typeof o.name === 'string' && typeof o.url !== 'string' && key !== 'spec') {
    out.url = `/game/football/x/${encodeURIComponent(o.name)}/slug`;
  }
  return out;
}

/** The block with every url taken out. */
function withoutUrls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutUrls);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([k]) => k !== 'url')
      .map(([k, v]) => [k, withoutUrls(v)])
  );
}

function html(j: GameBlockJson, density: GameBlockDensity = 'article') {
  const res = toGameBlockConfig(j);
  if (!res.ok) throw new Error(`did not map: ${res.reason}`);
  const view = h(GameBlockView, { config: res.config, density });
  return renderToStaticMarkup(
    h(GameBlockValuesProvider, {
      initial: { [res.config.snapshotId]: gatedValuesFromJson(j.gated) },
      children: view,
    })
  );
}

const ALL: Record<string, GameBlockJson> = {
  ...(TEAM_LEAGUE_MATCH_EXAMPLES as Record<string, GameBlockJson>),
  ...(PLAYER_EXAMPLES as unknown as Record<string, GameBlockJson>),
};

/**
 * Blocks whose rows name entities: more links than the title's. The rest
 * (honours, absences) name only the subject or entities with no page.
 */
const ROW_LINKS = new Set([
  'league-bracket',
  'league-fixtures',
  'league-leaders',
  'league-table',
  'league-team-stats',
  'manager-record',
  'match-fan-grades',
  'match-missing-players',
  'match-player-of-the-match',
  'match-result',
  'match-stats',
  'player-career',
  'player-form',
  'player-match-log',
  'player-transfers',
  'team-form',
  'team-out-and-doubtful',
  'team-squad',
  'team-transfers',
]);

/** Blocks that draw no entity name (figures, wheels, trend lines). */
const NO_NAMES = new Set([
  'player-percentile-wheel',
  'player-season-trend',
  'player-comparison',
  'team-goal-timing',
  'team-season-totals',
  'match-predictions',
  'player-archetypes',
  'player-similar',
  'league-strength',
  'player-similarity-orbit',
]);

describe('entity links', () => {
  for (const [id, j] of Object.entries(ALL)) {
    const linked = withUrls(j) as GameBlockJson;
    it(`${id}: links when urls are present, plain text without`, () => {
      const withLinks = html(linked);
      const without = html(withoutUrls(j) as GameBlockJson);
      if (NO_NAMES.has(id) || id.startsWith('player-similarity-orbit')) {
        return;
      }
      expect(withLinks.split(LINK).length - 1, id).toBeGreaterThan(0);
      expect(without, id).not.toContain(LINK);
      if (ROW_LINKS.has(id)) expect(withLinks.split(LINK).length - 1, id).toBeGreaterThan(2);
    });
    it(`${id}: a picker tile draws no links`, () => {
      expect(html(linked, 'tile')).not.toContain(LINK);
    });
  }
});
