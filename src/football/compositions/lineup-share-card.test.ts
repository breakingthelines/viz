import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  LINEUP_SHARE_CARD_SIZE,
  LINEUP_SHARE_RATIOS,
  LineupShareCard,
  lineupShareLayout,
  shareNumberColor,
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
      const column = 11 * L.nameSize * 1.2 + 10 * L.rowGap;
      expect(column).toBeLessThanOrEqual(L.height - L.titleSize);
    }
  });

  it('keeps a long title inside the card at every ratio', () => {
    const title = "Arne Slot's Liverpool, title run 2026/27 and the long way round";
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const L = lineupShareLayout(ratio, 11, title);
      expect(L.titleLeft + L.titleMaxWidth).toBeLessThanOrEqual(L.width - L.margin + 0.001);
      expect(L.titleSize).toBeLessThanOrEqual(lineupShareLayout(ratio, 11, '').titleSize);
      // Wrapped at word breaks rather than cut with an ellipsis.
      const out = html({ ratio, title });
      expect(out).not.toContain('text-overflow');
      expect(L.titleLines).toBeGreaterThan(1);
    }
    const short = lineupShareLayout('2:3', 11, 'Short');
    expect(short.titleSize).toBe(lineupShareLayout('2:3', 11, '').titleSize);
    expect(short.titleLines).toBe(1);
  });

  it('gives the title and the names line boxes tall enough for descenders', () => {
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const out = html({ ratio, title: 'Eng' });
      expect(out).toMatch(/data-slot="share-title"[^>]*line-height:1\.2/);
      expect(out).toMatch(/data-slot="share-player"[^>]*line-height:1\.2/);
      expect(out).not.toMatch(/data-slot="share-title"[^>]*overflow:hidden/);
    }
  });

  it('keeps the XI and the title band apart with long surnames and a long title', () => {
    const long = ['Alexander-Arnold', 'Gyökeres', 'Dominik Szoboszlai', 'Kvaratskhelia'];
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const L = lineupShareLayout(ratio, 11, 'The thirty character title xx', long);
      const column = 11 * L.nameSize * 1.2 + 10 * L.rowGap;
      expect(column).toBeLessThanOrEqual(
        L.height - L.margin * 4 - L.titleLines * L.titleSize * 1.2 - L.margin * 2 + 0.001
      );
      // The longest surname fits the column's width.
      const widest = Math.max(...long.map((n) => n.length));
      expect(widest * 0.56 * L.nameSize).toBeLessThanOrEqual(L.nameMaxWidth + 0.001);
    }
  });

  it('shows the empty magazine issue artwork when there is no photo', () => {
    const out = html();
    expect(out).toContain('data-slot="share-placeholder"');
    expect(out).toContain('src="/textures/mag-doodle.png"');
    const withPhoto = html({ heroImageUrl: 'https://example.invalid/p.jpg' });
    expect(withPhoto).not.toContain('share-placeholder');
    expect(withPhoto).toContain('https://example.invalid/p.jpg');
  });

  it('keeps squad numbers readable on the dark card', () => {
    expect(shareNumberColor('#151515')).toBe('white');
    expect(shareNumberColor('#1d2a6b')).toBe('white');
    expect(shareNumberColor('#ffc038')).toBe('#ffc038');
    expect(shareNumberColor('#ffffff')).toBe('#ffffff');
    expect(shareNumberColor(undefined)).toBe('white');
    expect(html({ numberColor: '#151515' })).not.toContain('color:#151515');
  });
});
