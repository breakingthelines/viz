import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EIGHTEEN_ZONES, zoneAt } from './pitch-zones';
import { Pitch } from './pitch';

describe('EIGHTEEN_ZONES', () => {
  it('has 18 equal cells numbered from the own-goal end', () => {
    expect(EIGHTEEN_ZONES).toHaveLength(18);
    expect(EIGHTEEN_ZONES[0]).toMatchObject({ zone: 1, x0: 0, y0: 0 });
    expect(EIGHTEEN_ZONES[2]).toMatchObject({ zone: 3, x0: 0 });
    expect(EIGHTEEN_ZONES[2]!.y1).toBeCloseTo(100);
    expect(EIGHTEEN_ZONES[15]!.x0).toBeCloseTo(500 / 6);
    expect(EIGHTEEN_ZONES[17]).toMatchObject({ zone: 18, x1: 100, y1: 100 });
  });

  it('finds the zone of a point', () => {
    expect(zoneAt(1, 1)).toBe(1);
    expect(zoneAt(99, 99)).toBe(18);
    expect(zoneAt(50, 50)).toBe(11);
  });
});

describe('Pitch zones overlay', () => {
  it.each(['portrait', 'landscape'] as const)('draws 5 band and 2 channel lines in %s', (o) => {
    const html = renderToStaticMarkup(
      createElement(Pitch, { orientation: o, fillEdgeToEdge: true, zones: 'eighteen' })
    );
    expect(html.match(/<line [^>]*vector-effect/g)).toHaveLength(7);
    expect(html).toContain('data-slot="pitch-zones"');
  });

  it('draws nothing by default', () => {
    expect(renderToStaticMarkup(createElement(Pitch))).not.toContain('pitch-zones');
  });

  it('turf uses the Figma pitch colour', () => {
    expect(renderToStaticMarkup(createElement(Pitch, { theme: 'turf' }))).toContain('#37803a');
  });
});
