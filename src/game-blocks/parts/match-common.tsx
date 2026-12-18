import type { GameBlockComponentProps } from '../block-props';
import {
  EntityLink,
  clubFit,
  clubName,
  teamCrestSrc,
  useBlockLayout,
  type BlockFrameProps,
  type BlockHero,
} from '../skin/index';
import {
  kickoffParts,
  matchLine,
  matchScore,
  matchTitle,
  penaltiesNote,
  statusLabel,
  type GameBlockMatchJson,
} from './team-league-match-common';
import { blockTitle, frameBase } from './team-league-match-ui';

/**
 * The score as the hero once a match is under way ("2-1", "full time"), else
 * the kick-off time, else nothing.
 */
export function matchHero(match: GameBlockMatchJson | undefined): BlockHero | undefined {
  if (!match) return undefined;
  const score = matchScore(match);
  if (score) {
    const pens = penaltiesNote(match);
    return {
      figure: score,
      label: (statusLabel(match.status) || 'score').toLowerCase(),
      baseline: pens ? [pens] : undefined,
    };
  }
  const status = statusLabel(match.status);
  if (status) return undefined;
  const ko = kickoffParts(match.kickoff);
  return ko ? { figure: ko.time, label: 'kick-off' } : undefined;
}

/** "Home v Away" with each team opening its page: the club form drops on a narrow block. */
function MatchTitle({ match }: { match: GameBlockMatchJson }) {
  const { narrow } = useBlockLayout();
  const name = (n: string | undefined) => (narrow ? clubFit(n, true) : clubName(n));
  return (
    <>
      <EntityLink href={match.home?.team?.url}>{name(match.home?.team?.name)}</EntityLink>
      {' v '}
      <EntityLink href={match.away?.team?.url}>{name(match.away?.team?.name)}</EntityLink>
    </>
  );
}

/** Frame props for a match block: both crests as the title art, "Home v Away" as the title. */
export function matchFrame(
  props: GameBlockComponentProps<unknown>,
  match: GameBlockMatchJson | undefined,
  noun: string
): Omit<BlockFrameProps, 'children'> {
  const home = teamCrestSrc(match?.home?.team);
  const away = teamCrestSrc(match?.away?.team);
  const base = frameBase(props, {
    context: matchLine(props.config, match),
    noun,
    media:
      home || away
        ? { kind: 'pair', src: home || away, pairSrc: home ? away : undefined }
        : undefined,
  });
  const title = blockTitle(props.config, matchTitle(match));
  const origin = props.config.titleOrigin;
  const authored = origin === 'author' || origin === 'regista';
  const fit = (n: string | undefined) => clubFit(n, true);
  const titleNarrow =
    !authored && match?.home?.team?.name && match?.away?.team?.name
      ? `${fit(match.home.team.name)} v ${fit(match.away.team.name)}`
      : undefined;
  const linked = !!(match?.home?.team?.url || match?.away?.team?.url);
  const titleSlot =
    base.titleSlot ??
    (!authored && titleNarrow && match && linked ? <MatchTitle match={match} /> : undefined);
  return { ...base, title, titleNarrow, titleSlot };
}
