import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import {
  LineupShareCard,
  LINEUP_SHARE_CARD_SIZE,
  LINEUP_SHARE_RATIOS,
  type LineupShareRatio,
} from './lineup-share-card';
import { LIVERPOOL_XI } from '#/test/fixtures/lineup-xi';

const PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#8a9bb5'/><stop offset='1' stop-color='#1d3a7a'/></linearGradient></defs><rect width='800' height='800' fill='url(#g)'/></svg>"
  );

const meta = {
  title: 'Football/Compositions/LineupShareCard',
  component: LineupShareCard,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    title: 'Liverpool XI',
    clubName: 'Liverpool',
    competition: 'Premier League',
    season: '2026/2027',
    numberColor: '#ffc038',
    heroImageUrl: PHOTO,
    players: LIVERPOOL_XI.map((p, i) => ({ ...p, isCaptain: i === 2 })),
  },
  decorators: [
    (Story) => (
      <div
        style={{ transform: 'scale(0.4)', transformOrigin: 'top left', width: 700, height: 700 }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LineupShareCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma 3478:10945 at 2:3. */
export const Portrait: Story = {
  args: { ratio: '2:3' },
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>('[data-slot="lineup-share-card"]')!;
    expect(card.offsetWidth).toBe(LINEUP_SHARE_CARD_SIZE['2:3'].width);
    expect(card.offsetHeight).toBe(LINEUP_SHARE_CARD_SIZE['2:3'].height);
  },
};
export const Landscape: Story = { args: { ratio: '3:2' } };
export const Square: Story = { args: { ratio: '1:1' } };
export const Story916: Story = { args: { ratio: '9:16' } };
export const Widescreen: Story = { args: { ratio: '16:9' } };
/** A custom lineup knows no competition or season, so the edge text is left out. */
export const NoEdgeText: Story = { args: { competition: undefined, season: undefined } };

/**
 * Descenders, long titles and long surnames, at every ratio, with no photo.
 *
 * The owner's "Eng" lost the tail of its g: the title's line box was the font
 * size and the title clipped to it. Each title and name below must have its
 * whole inline box (the font's ascent to its descent, which is where a g, j,
 * p, q or y ends) inside its own element and inside the card, and nothing may
 * run off the card's right edge. A long title wraps at word breaks.
 */
const EDGE_PLAYERS = [
  'Jordan Pickford',
  'Trent Alexander-Arnold',
  'Joško Gvardiol',
  'Paul Pogba',
  'Viktor Gyökeres',
  'Dominik Szoboszlai',
  'Khvicha Kvaratskhelia',
  'Jeremy Doku',
  'Pape Matar Sarr',
  'Yoane Wissa',
  'Joao Pedro',
].map((name, i) => ({ id: `e${i}`, name, shirtNumber: i + 1 }));

const EDGE_TITLES = ['Eng', 'Pogba', 'Gyökeres', 'Gyökeres and the jumping Pogba squad'];

function inkInside(el: HTMLElement, box: DOMRect): boolean {
  const range = document.createRange();
  range.selectNodeContents(el);
  return [...range.getClientRects()].every(
    (r) => r.top >= box.top - 0.5 && r.bottom <= box.bottom + 0.5 && r.right <= box.right + 0.5
  );
}

export const DescendersAndLongNames: Story = {
  args: { heroImageUrl: undefined, players: EDGE_PLAYERS },
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, width: 9000 }}>
      {LINEUP_SHARE_RATIOS.flatMap((ratio: LineupShareRatio) =>
        EDGE_TITLES.map((title) => (
          <LineupShareCard key={`${ratio}-${title}`} {...args} ratio={ratio} title={title} />
        ))
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const cards = [
      ...canvasElement.querySelectorAll<HTMLElement>('[data-slot="lineup-share-card"]'),
    ];
    expect(cards).toHaveLength(LINEUP_SHARE_RATIOS.length * EDGE_TITLES.length);
    for (const card of cards) {
      const cardBox = card.getBoundingClientRect();
      const title = card.querySelector<HTMLElement>('[data-slot="share-title"]')!;
      const titleBox = title.getBoundingClientRect();
      // The title's glyph boxes sit inside its own box and inside the card.
      expect(inkInside(title, titleBox), `${card.dataset.ratio} ${title.textContent}`).toBe(true);
      expect(inkInside(title, cardBox)).toBe(true);
      // Never cut with an ellipsis, never broken inside a word.
      expect(getComputedStyle(title).textOverflow).not.toBe('ellipsis');
      expect(getComputedStyle(title).overflow).not.toBe('hidden');
      for (const name of card.querySelectorAll<HTMLElement>('[data-slot="share-player"]')) {
        expect(inkInside(name, name.getBoundingClientRect()), name.textContent ?? '').toBe(true);
        expect(inkInside(name, cardBox), name.textContent ?? '').toBe(true);
      }
      // The XI ends above the title.
      const xi = card.querySelector<HTMLElement>('[data-slot="share-xi"]')!.getBoundingClientRect();
      expect(xi.bottom).toBeLessThanOrEqual(titleBox.top + 0.5);
      // No photo: the empty magazine issue's artwork.
      expect(card.querySelector('[data-slot="share-placeholder"]')).not.toBeNull();
    }
  },
};
