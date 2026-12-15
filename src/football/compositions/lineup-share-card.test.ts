import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  LINEUP_SHARE_CARD_SIZE,
  LINEUP_SHARE_RATIOS,
  LineupShareCard,
  lineupShareLayout,
} from './lineup-share-card';

const players = Array.from({ length: 11 }, (_, i) => ({
  id: `p${i}`,
  name: `Player ${i + 1}`,
  shirtNumber: i + 1,
  isCaptain: i === 1,
}));

const html = (props: Partial<Parameters<typeof LineupShareCard>[0]> = {}) =>
  renderToStaticMarkup(
    createElement(LineupShareCard, {
      title: "Xabi's Chelsea",
      players,
      ...props,
    })
  );

describe('LineupShareCard', () => {
  it('exports each ratio at its size', () => {
    expect(LINEUP_SHARE_CARD_SIZE).toEqual({
      '2:3': { width: 1080, height: 1620 },
      '3:2': { width: 1620, height: 1080 },
      '1:1': { width: 1200, height: 1200 },
      '9:16': { width: 1080, height: 1920 },
      '16:9': { width: 1920, height: 1080 },
    });
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const { width, height } = LINEUP_SHARE_CARD_SIZE[ratio];
      const out = html({ ratio });
      expect(out).toContain(`width:${width}px`);
      expect(out).toContain(`height:${height}px`);
    }
  });

  it('shows competition and season only when both are known', () => {
    expect(html({ competition: 'Premier League', season: '2026/2027' })).toContain(
      'share-competition'
    );
    expect(html({ competition: 'Premier League' })).not.toContain('share-competition');
    expect(html({ season: '2026/2027' })).not.toContain('share-season');
    expect(html()).not.toContain('share-competition');
  });

  it('draws the club in normal case, a captain C and no formation footer', () => {
    const out = html({ clubName: 'Chelsea' });
    expect(out).toContain('>Chelsea<');
    expect(out).not.toMatch(/text-transform/i);
    expect(out.match(/share-captain/g)).toHaveLength(1);
    expect(out.toLowerCase()).not.toContain('formation');
  });

  it('keeps the whole XI inside the card on every ratio', () => {
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const L = lineupShareLayout(ratio, 11);
      const column = 11 * L.nameSize + 10 * L.rowGap;
      expect(column).toBeLessThanOrEqual(L.height - L.titleSize);
    }
  });

  it('keeps a long title inside the card at every ratio', () => {
    const title = "Arne Slot's Liverpool, title run 2026/27 and the long way round";
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const L = lineupShareLayout(ratio, 11, title);
      expect(L.titleLeft + L.titleMaxWidth).toBeLessThanOrEqual(L.width - L.margin + 0.001);
      expect(L.titleSize).toBeLessThanOrEqual(lineupShareLayout(ratio, 11, '').titleSize);
      expect(html({ ratio, title })).toContain('white-space:nowrap');
    }
    const short = lineupShareLayout('2:3', 11, 'Short');
    expect(short.titleSize).toBe(lineupShareLayout('2:3', 11, '').titleSize);
  });
});
