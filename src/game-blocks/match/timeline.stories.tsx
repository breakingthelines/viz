import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import type { GameBlockConfig } from '../types';
import { GameBlockView } from '../view';
import type { MatchTimelineDataJson } from './types';
import {
  BLOCK_STORY_ARGS,
  BLOCK_STORY_ARG_TYPES,
  blockStory,
  commonChecks,
  exampleConfig,
  lockedChecks,
  unavailableStory,
} from '../fixtures/block-story';

/**
 * Match › Timeline in the three author looks. EXAMPLE FIGURES ONLY:
 * plausible, not real. Crests are a placeholder badge.
 */
const Block = blockStory('match-timeline');

const meta = {
  title: 'Game blocks/Match/Timeline',
  component: Block,
  parameters: { layout: 'fullscreen' },
  args: BLOCK_STORY_ARGS,
  argTypes: BLOCK_STORY_ARG_TYPES,
} satisfies Meta<typeof Block>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editorial680: Story = { play: commonChecks };
export const Editorial390: Story = { args: { width: 390 }, play: commonChecks };
export const Poster680: Story = { args: { look: 'poster', media: 'crest' }, play: commonChecks };
export const Poster390: Story = {
  args: { look: 'poster', media: 'crest', width: 390 },
  play: commonChecks,
};
export const PosterNoImage: Story = { args: { look: 'poster' }, play: commonChecks };
export const Annotated680: Story = { args: { look: 'annotated' }, play: commonChecks };
export const Annotated390: Story = { args: { look: 'annotated', width: 390 }, play: commonChecks };
export const WithCrests: Story = { args: { media: 'crest' }, play: commonChecks };
export const Locked: Story = { args: { reader: 'free' }, play: lockedChecks('match-timeline') };
export const LockedPoster: Story = {
  args: { reader: 'free', look: 'poster' },
  play: lockedChecks('match-timeline'),
};
export const Pending: Story = { args: { reader: 'pending' } };
export const CustomTitleAndSubheading: Story = {
  args: { title: 'A title the author typed', subheading: 'An optional subheading' },
};
const PAGE = { chrome: 'none', events: 'all' };

/** The match page: no title row, every event, oldest first. */
export const PageFinished680: Story = { args: { extra: PAGE }, play: commonChecks };
export const PageFinished390: Story = { args: { extra: PAGE, width: 390 }, play: commonChecks };
/** Live at 67': newest first, the marker on the strip, the rest dimmed. */
export const PageLive680: Story = {
  args: { extra: { ...PAGE, order: 'newest', liveMinute: '67' } },
};
export const PageLive390: Story = {
  args: { extra: { ...PAGE, order: 'newest', liveMinute: '67' }, width: 390 },
};
export const PageHalfTime: Story = {
  args: { extra: { ...PAGE, order: 'newest', liveMinute: '45', livePhase: 'HT' } },
};
export const PageStoppage: Story = {
  args: { extra: { ...PAGE, order: 'newest', liveMinute: '90+3' } },
};
const ref = (n: string) => ({ id: `p-${n}`, name: n });
/** One of each kind of row: every icon the page's list draws. EXAMPLE FIGURES ONLY. */
const EVERY_KIND: MatchTimelineDataJson = {
  match: {
    home: { team: { id: 'h', name: 'Arsenal' }, score: 2 },
    away: { team: { id: 'a', name: 'Real Madrid' }, score: 1 },
  },
  events: [
    {
      minute: '8',
      side: 'GAME_BLOCK_SIDE_AWAY',
      kind: 'KIND_GOAL',
      player: ref('Mbappe'),
      relatedPlayer: ref('Diomande'),
    },
    {
      minute: '17',
      side: 'GAME_BLOCK_SIDE_HOME',
      kind: 'KIND_PENALTY_GOAL',
      player: ref('Odegaard'),
    },
    {
      minute: '23',
      side: 'GAME_BLOCK_SIDE_AWAY',
      kind: 'KIND_MISSED_PENALTY',
      player: ref('Vinicius'),
    },
    { minute: '31', side: 'GAME_BLOCK_SIDE_AWAY', kind: 'KIND_OWN_GOAL', player: ref('Diomande') },
    {
      minute: '38',
      side: 'GAME_BLOCK_SIDE_HOME',
      kind: 'KIND_YELLOW_CARD',
      player: ref('Rice'),
      detail: 'Foul',
    },
    {
      minute: '44',
      side: 'GAME_BLOCK_SIDE_AWAY',
      kind: 'KIND_VAR',
      detail: 'Goal cancelled',
    },
    {
      minute: '46',
      side: 'GAME_BLOCK_SIDE_HOME',
      kind: 'KIND_SUBSTITUTION',
      player: ref('Gyokeres'),
      relatedPlayer: ref('Guimaraes'),
    },
    {
      minute: '58',
      side: 'GAME_BLOCK_SIDE_HOME',
      kind: 'KIND_RED_CARD',
      player: ref('Saliba'),
      detail: 'Red card',
    },
    {
      minute: '71',
      side: 'GAME_BLOCK_SIDE_AWAY',
      kind: 'KIND_RED_CARD',
      player: ref('Tchouameni'),
      detail: 'Second yellow',
    },
  ],
};

function everyKind(extra: Record<string, string>, width = 680) {
  return function EveryKind() {
    const c = exampleConfig('match-timeline');
    const config: GameBlockConfig = {
      ...c,
      data: EVERY_KIND as unknown as Record<string, unknown>,
      options: { ...c.options, extra },
    };
    return (
      <div style={{ width, maxWidth: '100vw', margin: '0 auto', padding: '28px 0' }}>
        <GameBlockView config={config} density="article" />
      </div>
    );
  };
}

/** Every icon on a page: ball, penalty ball, missed penalty, own goal, cards, VAR, substitution, assist boot. */
export const PageEveryKind: Story = {
  render: everyKind(PAGE),
  play: async ({ canvasElement }) => {
    const kinds = [...canvasElement.querySelectorAll('[data-event-icon]')].map((e) =>
      e.getAttribute('data-event-icon')
    );
    await expect(kinds).toEqual([
      'goal',
      'assist',
      'penalty',
      'missed-penalty',
      'own-goal',
      'yellow-card',
      'var',
      'substitution',
      'red-card',
      'second-yellow',
    ]);
  },
};
export const PageEveryKind390: Story = { render: everyKind(PAGE, 390) };
/** The same rows with icons off: the inline card chip returns. */
export const PageNoIcons: Story = { render: everyKind({ ...PAGE, icons: 'off' }) };
/** The default article and share-card look, with no icons (the default). */
export const ArticleNoIcons: Story = { render: everyKind({}) };
/** The same article look with icons on (`icons: "on"`), to compare. */
export const ArticleWithIcons: Story = { render: everyKind({ icons: 'on' }) };
export const Unavailable: Story = {
  render: unavailableStory('match-timeline', 'Not played yet'),
};

/** A strip dot lights its row on focus or hover; each dot is named "Saka 23', 1-0". */
export const DotHighlightsRow: Story = {
  play: async (ctx) => {
    await commonChecks(ctx);
    const dot = ctx.canvasElement.querySelector<SVGGElement>('[data-strip-mark]');
    await expect(dot).not.toBeNull();
    await expect(dot?.getAttribute('aria-label')).toMatch(/^.+ \d+(\+\d+)?', \d+-\d+$/);
    dot?.dispatchEvent(new FocusEvent('focus'));
    dot?.focus();
    await waitFor(() =>
      expect(ctx.canvasElement.querySelector('[data-timeline-active]')).not.toBeNull()
    );
  },
};
