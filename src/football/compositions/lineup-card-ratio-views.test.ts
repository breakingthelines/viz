import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  LINEUP_CARD_VARIANTS,
  LineupCardCarousel,
  LineupCardView,
  lineupCardVariantSize,
  lineupShareVariant,
  type LineupCardViewData,
} from './lineup-card-carousel';
import { LINEUP_SHARE_CARD_SIZE, LINEUP_SHARE_RATIOS } from './lineup-share-card';
import { LineupCardPitch } from './lineup-card-pitch';
import type { LineupSlot } from './lineup-pitch';

const players = Array.from({ length: 11 }, (_, i) => ({
  id: `p${i}`,
  name: `Player ${i + 1}`,
  shirtNumber: i + 1,
  isCaptain: i === 1,
}));
const slots: LineupSlot[] = players.map((player, i) => ({
  x: (i % 4) * 25 + 10,
  y: Math.floor(i / 4) * 30 + 15,
  role: 'CM',
  player,
}));
const data: LineupCardViewData = { title: "Xabi's Chelsea", players, slots, clubName: 'Chelsea' };

describe('share-card views', () => {
  it('each ratio is one variant at its export size', () => {
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const v = lineupShareVariant(ratio);
      expect(v.ratio).toBe(ratio);
      expect(v.id).toMatch(/^share-\d+-\d+$/);
      const { width, height } = LINEUP_SHARE_CARD_SIZE[ratio];
      expect(lineupCardVariantSize(v)).toMatchObject({ width, height });
      const html = renderToStaticMarkup(createElement(LineupCardView, { variant: v, data }));
      expect(html).toContain('data-slot="lineup-share-card"');
      expect(html).toContain(`data-ratio="${ratio}"`);
      expect(html).toContain('Chelsea');
    }
  });

  it('the original four variants are unchanged and draw the original card', () => {
    expect(LINEUP_CARD_VARIANTS.map((v) => v.id)).toEqual([
      'portrait-list',
      'portrait-pitch',
      'square-list',
      'square-pitch',
    ]);
    expect(LINEUP_CARD_VARIANTS.every((v) => v.ratio === undefined)).toBe(true);
    expect(lineupCardVariantSize(LINEUP_CARD_VARIANTS[0]!)).toEqual({
      width: 1000,
      height: 1200,
      fit: 1,
    });
    const html = renderToStaticMarkup(
      createElement(LineupCardView, { variant: LINEUP_CARD_VARIANTS[0]!, data })
    );
    expect(html).not.toContain('lineup-share-card');
  });

  it('the gallery sizes a ratio view from its export size', () => {
    const html = renderToStaticMarkup(
      createElement(LineupCardCarousel, { data, variants: [lineupShareVariant('16:9')] })
    );
    expect(html).toContain('data-variant="share-16-9"');
    expect(html).toContain('width:1920px');
  });
});

describe('card pitch view', () => {
  const render = (pitchView?: 'default' | 'turf' | 'zones') =>
    renderToStaticMarkup(createElement(LineupCardPitch, { slots, pitchView }));
  it('absent and default render identically', () => {
    expect(render(undefined)).toBe(render('default'));
  });
  it('turf and zones change the pitch', () => {
    expect(render('turf')).not.toBe(render());
    expect(render('zones')).not.toBe(render());
    expect(render('turf')).toContain('#37803a');
  });
});
