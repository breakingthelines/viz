import { EntityLink, playerShort, useBlockLayout, useBodyFont } from '../skin/index';
import type { GameBlockScorerJson } from '../match/types';
import { type GameBlockSideJson } from './team-league-match-common';

interface ScorerLine {
  name: string;
  mins: string;
  player?: GameBlockScorerJson['player'];
}

function scorerLineItems(scorers: GameBlockScorerJson[], side: GameBlockSideJson): ScorerLine[] {
  const out = new Map<string, { mins: string[]; player?: GameBlockScorerJson['player'] }>();
  for (const s of scorers) {
    if (s.side !== side) continue;
    const name = playerShort(s.player);
    const minute = `${s.minute ?? ''}'${s.detail ? ` ${s.detail}` : ''}`;
    const run = out.get(name) ?? { mins: [], player: s.player };
    run.mins.push(minute);
    out.set(name, run);
  }
  return [...out.entries()].map(([name, r]) => ({
    name,
    mins: r.mins.join(', '),
    player: r.player,
  }));
}

/** "Saka 23', 67' pen" per scorer, in first-goal order. */
export function scorerLines(scorers: GameBlockScorerJson[], side: GameBlockSideJson): string[] {
  return scorerLineItems(scorers, side).map((l) => `${l.name} ${l.mins}`);
}

/** Scorers under each side: home left, away right. */
export function ScorerColumns({ scorers }: { scorers: GameBlockScorerJson[] }) {
  const font = useBodyFont();
  const { look } = useBlockLayout();
  const home = scorerLineItems(scorers, 'GAME_BLOCK_SIDE_HOME');
  const away = scorerLineItems(scorers, 'GAME_BLOCK_SIDE_AWAY');
  const list = (lines: ScorerLine[], align: 'left' | 'right', label: string) => (
    <ul
      aria-label={label}
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        textAlign: align,
        fontFamily: font,
        fontSize: look === 'editorial' ? 16 : 14,
        lineHeight: 1.45,
        color: 'var(--btl-block-ink-2)',
      }}
    >
      {lines.map((l) => (
        <li key={`${l.name} ${l.mins}`}>
          <EntityLink href={l.player?.url}>{l.name}</EntityLink> {l.mins}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        columnGap: 16,
        borderTop: '1px solid var(--btl-block-line-strong)',
        paddingTop: 8,
      }}
    >
      {list(home, 'left', 'Home scorers')}
      {list(away, 'right', 'Away scorers')}
    </div>
  );
}
