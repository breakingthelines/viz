import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  HERO_TONE_COLS,
  HERO_TONE_ROWS,
  SHARE_SCRIM_MAX,
  contrastRatio,
  heroToneFromPixels,
  lineupShareScrim,
  relativeLuminance,
  scrimTint,
  type LineupHeroTone,
} from './lineup-share-scrim';
import {
  LINEUP_SHARE_RATIOS,
  LineupShareCard,
  lineupShareLayout,
  lineupShareTextRegions,
  type LineupShareRatio,
} from './lineup-share-card';

/** An image of one colour, as RGBA pixels. */
function solid(w: number, h: number, [r, g, b]: [number, number, number]): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) d.set([r, g, b, 255], i * 4);
  return d;
}

/** A photo whose left half is `left` and right half is `right`. */
function halves(left: number, right: number): LineupHeroTone {
  const luma = Array.from({ length: HERO_TONE_COLS * HERO_TONE_ROWS }, (_, i) =>
    i % HERO_TONE_COLS < HERO_TONE_COLS / 2 ? left : right
  );
  return { luma, cols: HERO_TONE_COLS, rows: HERO_TONE_ROWS, aspect: 1.5, color: '#c8102e' };
}

function scrimFor(tone: LineupHeroTone | undefined, ratio: LineupShareRatio = '2:3') {
  const L = lineupShareLayout(ratio, 11, 'England', ['Alexander-Arnold', 'Kane']);
  return lineupShareScrim({
    tone,
    width: L.width,
    height: L.height,
    regions: lineupShareTextRegions(L),
  });
}

describe('measuring a photo', () => {
  it('reads a white photo as white and a black one as black, cell by cell', () => {
    const white = heroToneFromPixels(solid(40, 40, [255, 255, 255]), 40, 40, 1.5);
    expect(white.luma).toHaveLength(HERO_TONE_COLS * HERO_TONE_ROWS);
    expect(Math.min(...white.luma)).toBeCloseTo(1, 2);
    expect(white.aspect).toBe(1.5);
    const black = heroToneFromPixels(solid(40, 40, [0, 0, 0]), 40, 40, 1);
    expect(Math.max(...black.luma)).toBe(0);
  });

  it("finds a photo's dominant colour", () => {
    const red = heroToneFromPixels(solid(40, 40, [200, 16, 46]), 40, 40, 1);
    expect(red.color).toBe('#c8102e');
  });
});

describe('the scrim', () => {
  it('is as strong as white type needs over a white photo, within the cap', () => {
    const s = scrimFor(halves(1, 1));
    expect(s.names.alpha).toBeGreaterThan(0.4);
    expect(s.names.alpha).toBeLessThanOrEqual(SHARE_SCRIM_MAX);
    expect(s.title.alpha).toBeGreaterThan(0);
  });

  it('leaves a dark photo alone', () => {
    const s = scrimFor(halves(0.02, 0.02));
    expect(s.names.alpha).toBe(0);
    expect(s.title.alpha).toBe(0);
    expect(s.namesBlur).toBe(0);
  });

  it('weights to where the type is: a bright right half darkens the XI, not the title', () => {
    // Every ratio's XI sits right; a 2:3 title sits left of centre.
    const s = scrimFor(halves(0.02, 1));
    expect(s.names.alpha).toBeGreaterThan(0.4);
    expect(s.names.alpha).toBeGreaterThan(s.title.alpha);
  });

  it('follows the focal point: the same photo cropped elsewhere needs a different scrim', () => {
    const L = lineupShareLayout('2:3', 11, 'England', ['Kane']);
    const tone = halves(0.02, 1);
    const at = (x: number) =>
      lineupShareScrim({
        tone,
        width: L.width,
        height: L.height,
        focal: { x, y: 0.5 },
        regions: lineupShareTextRegions(L),
      }).names.alpha;
    // A 3:2 photo in a 2:3 card: at x=0 the card shows the photo's dark left.
    expect(at(0)).toBeLessThan(at(1));
  });

  it('meets 4.5:1 for white type over a mid-grey photo at every ratio', () => {
    for (const ratio of LINEUP_SHARE_RATIOS) {
      const s = scrimFor(halves(0.5, 0.5), ratio);
      // Grey under the overall darken then the names scrim, blended in sRGB.
      const enc = (l: number) => (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055);
      const dec = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      const t = enc(
        relativeLuminance(
          ...([1, 3, 5].map((i) => Number.parseInt(s.tint.slice(i, i + 2), 16)) as [
            number,
            number,
            number,
          ])
        )
      );
      let g = enc(0.5);
      g = (1 - s.overall) * g + s.overall * t;
      g = (1 - s.names.alpha) * g + s.names.alpha * t;
      expect(contrastRatio(1, dec(g))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("is tinted with the photo's colour, darkened and desaturated, never grey on a colourful photo", () => {
    const tint = scrimTint('#c8102e');
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(tint.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
    expect(r).toBeGreaterThan(g);
    expect(relativeLuminance(r, g, b)).toBeLessThan(0.02);
    // A colourless photo takes the kit colour instead.
    expect(scrimTint('#808080', '#0b3d91')).not.toBe(scrimTint('#808080'));
  });

  it('with no tone, treats the photo as white', () => {
    const s = scrimFor(undefined);
    expect(s.names.alpha).toBeGreaterThan(0.4);
    expect(s.title.alpha).toBeGreaterThan(0);
    expect(s.tint).toBe('#000000');
  });

  it('draws only over a photo, in the same markup a capture takes', () => {
    const props = { title: 'England', players: [{ id: 'a', name: 'Harry Kane', shirtNumber: 9 }] };
    expect(renderToStaticMarkup(createElement(LineupShareCard, props))).not.toContain(
      'share-scrim'
    );
    const withPhoto = renderToStaticMarkup(
      createElement(LineupShareCard, { ...props, heroImageUrl: '/p.jpg', heroTone: halves(1, 1) })
    );
    expect(withPhoto).toContain('data-slot="share-scrim"');
    expect(withPhoto).toContain('linear-gradient(to left');
  });
});
