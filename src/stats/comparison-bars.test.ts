import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ComparisonBars,
  LOSING_BAR_OPACITY,
  groupRows,
  type ComparisonBarsRow,
} from './comparison-bars';

function row(
  partial: Partial<ComparisonBarsRow> & { key: string; group: string }
): ComparisonBarsRow {
  return {
    label: partial.key,
    left: { value: null, percentile: null },
    right: { value: null, percentile: null },
    unit: 'per90',
    ...partial,
  };
}

describe('groupRows', () => {
  it('groups rows by their group field, preserving each row within its group', () => {
    const rows = [
      row({ key: 'npg', group: 'Shooting' }),
      row({ key: 'key', group: 'Creating' }),
      row({ key: 'shots', group: 'Shooting' }),
    ];
    const grouped = groupRows(rows);
    expect(grouped.map((g) => g.group)).toEqual(['Shooting', 'Creating']);
    expect(grouped[0].rows.map((r) => r.key)).toEqual(['npg', 'shots']);
    expect(grouped[1].rows.map((r) => r.key)).toEqual(['key']);
  });

  it('orders groups by first appearance, not alphabetically', () => {
    const rows = [row({ key: 'a', group: 'Carrying' }), row({ key: 'b', group: 'Shooting' })];
    expect(groupRows(rows).map((g) => g.group)).toEqual(['Carrying', 'Shooting']);
  });

  it('returns an empty list for no rows', () => {
    expect(groupRows([])).toEqual([]);
  });
});

describe('ComparisonBars names', () => {
  const props = {
    left: { name: 'Palmer' },
    right: { name: 'Rogers' },
    rows: [row({ key: 'npg', group: 'Shooting' })],
  };
  it('draws the two names above the bars by default', () => {
    const html = renderToStaticMarkup(createElement(ComparisonBars, props));
    expect(html).toContain('Palmer');
    expect(html).toContain('Rogers');
  });
  it('leaves them out with names={false}', () => {
    const html = renderToStaticMarkup(createElement(ComparisonBars, { ...props, names: false }));
    expect(html).not.toContain('Palmer');
    expect(html).not.toContain('Rogers');
    expect(html).toContain('Shooting');
  });
});

describe('ComparisonBars winner bar', () => {
  const side = (percentile: number | null) => ({ value: percentile, percentile });
  const html = (rows: ComparisonBarsRow[]) =>
    renderToStaticMarkup(
      createElement(ComparisonBars, { left: { name: 'A' }, right: { name: 'B' }, rows })
    );
  const fills = (h: string) =>
    [...h.matchAll(/class="btl-cb-fill"([^>]*)>/g)].map((m) => ({
      muted: m[1]!.includes('data-muted'),
      opacity: Number(/opacity:([\d.]+)/.exec(m[1]!)?.[1]),
    }));

  it('mutes the losing side only', () => {
    const left = fills(html([row({ key: 'a', group: 'G', left: side(80), right: side(40) })]));
    expect(left).toEqual([
      { muted: false, opacity: 1 },
      { muted: true, opacity: LOSING_BAR_OPACITY },
    ]);
    const right = fills(html([row({ key: 'a', group: 'G', left: side(30), right: side(70) })]));
    expect(right.map((f) => f.muted)).toEqual([true, false]);
  });

  it('keeps both full on a tie or a missing percentile', () => {
    for (const r of [
      row({ key: 'a', group: 'G', left: side(50), right: side(50) }),
      row({ key: 'b', group: 'G', left: side(null), right: side(70) }),
    ]) {
      expect(fills(html([r])).map((f) => f.muted)).toEqual([false, false]);
    }
  });

  it('is a muted hue, not a faint one', () => {
    expect(LOSING_BAR_OPACITY).toBeGreaterThanOrEqual(0.35);
    expect(LOSING_BAR_OPACITY).toBeLessThanOrEqual(0.4);
  });
});
