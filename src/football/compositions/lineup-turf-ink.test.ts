import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getFormationTemplate } from '#/football/data/formations';
import { TURF_PITCH_COLOR } from '#/football/primitives/pitch';
import { LineupPitch, lineupRingInks, type LineupSlot } from './lineup-pitch';

/** WCAG 2 contrast ratio between two `#rrggbb` colours (`white` allowed). */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const h = hex === 'white' ? '#ffffff' : hex;
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const s = parseInt(h.slice(i, i + 2), 16) / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** Four empty slots beside seven filled ones, as in the owner's screenshot. */
const slots: LineupSlot[] = getFormationTemplate('4-3-3').map((t, i) => ({
  ...t,
  player: [1, 4, 7, 9].includes(i) ? undefined : { id: `p${i}`, name: `Player ${i}` },
}));

const builder = (theme: 'dark' | 'turf') =>
  renderToStaticMarkup(
    createElement(LineupPitch, {
      slots,
      theme,
      markerStyle: 'ring',
      editable: true,
      showNames: true,
      onSlotClick: () => {},
    })
  );

describe('the builder ring marks on the Turf pitch', () => {
  it('are white on Turf, where the dark pitch greys wash out', () => {
    expect(lineupRingInks('turf', undefined, 'white')).toEqual({
      ring: 'white',
      mark: 'white',
      label: 'white',
      name: 'white',
    });
    // The measured reason: Figma's greys against the Turf green, before and after.
    expect(contrast('#888888', TURF_PITCH_COLOR)).toBeLessThan(1.5);
    expect(contrast('#cccccc', TURF_PITCH_COLOR)).toBeLessThan(3.1);
    expect(contrast('white', TURF_PITCH_COLOR)).toBeGreaterThan(4.5);
  });

  it('keep the Figma greys on the dark pitch', () => {
    expect(lineupRingInks('dark', undefined, 'white')).toEqual({
      ring: '#888888',
      mark: '#cccccc',
      label: '#888888',
      name: '#cccccc',
    });
    expect(contrast('#888888', '#1f1f1f')).toBeGreaterThan(4.5);
  });

  it('follow the label colour the host resolved for a custom pitch colour', () => {
    expect(lineupRingInks('dark', '#f5f5f5', '#151515').label).toBe('#151515');
  });

  it('draw every empty ring, "+" and role label white in the markup', () => {
    const html = builder('turf');
    expect(html).not.toContain('#888888');
    expect(html).not.toContain('#cccccc');
    const roles = html.match(/data-slot="lineup-ring-role" fill="[^"]+"/g) ?? [];
    expect(roles).toHaveLength(4);
    for (const role of roles) expect(role).toContain('fill="white"');
    const plus = html.match(/data-slot="lineup-ring-plus" stroke="[^"]+"/g) ?? [];
    expect(plus).toHaveLength(4);
    for (const p of plus) expect(p).toContain('stroke="white"');
  });

  it('draw the reader empty slot solid on Turf, faint on the dark pitch', () => {
    const reader = (theme: 'dark' | 'turf') =>
      renderToStaticMarkup(
        createElement(LineupPitch, { slots, theme, markerStyle: 'tile', showNames: true })
      );
    expect(reader('dark')).toContain('opacity-30');
    expect(reader('turf')).not.toContain('opacity-30');
    expect(reader('turf')).not.toContain('opacity="0.55"');
  });
});
