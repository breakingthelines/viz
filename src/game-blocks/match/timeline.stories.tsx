import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import {
  BLOCK_STORY_ARGS,
  BLOCK_STORY_ARG_TYPES,
  blockStory,
  commonChecks,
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
