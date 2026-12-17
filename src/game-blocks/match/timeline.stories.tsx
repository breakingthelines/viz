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

/** Every icon on a page: ball, penalty ball, missed penalty, own goal, cards, VAR, substitution, assist pass arrow. */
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
const CANDIDATES: [string, string][] = [
  [
    'Pass arrow (chosen): Phosphor ArrowBendDownRight',
    'M229.66,157.66l-48,48A8,8,0,0,1,168,200V160H128A104.11,104.11,0,0,1,24,56a8,8,0,0,1,16,0,88.1,88.1,0,0,0,88,88h40V104a8,8,0,0,1,13.66-5.66l48,48A8,8,0,0,1,229.66,157.66Z',
  ],
  [
    'Laid on: Phosphor ArrowCircleUpRight',
    'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm40,120a8,8,0,0,1-16,0V115.31l-50.34,50.35a8,8,0,0,1-11.32-11.32L140.69,104H112a8,8,0,0,1,0-16h48a8,8,0,0,1,8,8Z',
  ],
  [
    'Runner: Phosphor PersonSimpleRun',
    'M120,56a32,32,0,1,1,32,32A32,32,0,0,1,120,56Zm103.28,74.08a8,8,0,0,0-10.6-4c-.25.12-26.71,10.72-72.18-20.19-52.29-35.54-88-7.77-89.51-6.57a8,8,0,1,0,10,12.48c.26-.21,25.12-19.5,64.07,3.27-4.25,13.35-12.76,31.82-25.25,47-18.56,22.48-41.11,32.56-67,30A8,8,0,0,0,31.2,208a92.29,92.29,0,0,0,9.34.47c27.38,0,52-12.38,71.63-36.18.57-.69,1.14-1.4,1.69-2.1C133.31,175.29,168,190.3,168,232a8,8,0,0,0,16,0c0-24.65-10.08-45.35-29.15-59.86a104.29,104.29,0,0,0-31.31-15.81A169.31,169.31,0,0,0,139,124c26.14,16.09,46.84,20,60.69,20,12.18,0,19.06-3,19.67-3.28A8,8,0,0,0,223.28,130.08Z',
  ],
];

/** The three assist icons that were considered, side by side at the row's small text size. The first is the one the block draws. */
export const AssistIconCandidates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, padding: 24, fontSize: 14 }}>
      {CANDIDATES.map(([label, d]) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <svg width={14} height={14} viewBox="0 0 256 256" aria-hidden="true">
            <path d={d} fill="currentColor" />
          </svg>
          <span>Diomande</span>
          <span style={{ marginLeft: 16, opacity: 0.6 }}>{label}</span>
        </div>
      ))}
    </div>
  ),
};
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
