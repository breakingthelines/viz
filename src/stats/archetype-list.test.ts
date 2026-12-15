import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ArchetypeList, orderedItems, type ArchetypeListItem } from './archetype-list';

function item(partial: Partial<ArchetypeListItem> & { id: string }): ArchetypeListItem {
  return {
    name: partial.id,
    percentile: null,
    held: false,
    state: 'value',
    metricKeys: [],
    metricLabels: '',
    ...partial,
  };
}

describe('orderedItems', () => {
  it('sorts value-state items by percentile, highest first', () => {
    const items = [
      item({ id: 'a', percentile: 40 }),
      item({ id: 'b', percentile: 92 }),
      item({ id: 'c', percentile: 65 }),
    ];
    expect(orderedItems(items).map((i) => i.id)).toEqual(['b', 'c', 'a']);
  });

  it('puts pending/locked event-only rows after every value row, regardless of percentile', () => {
    const items = [
      item({ id: 'low-value', percentile: 10, state: 'value' }),
      item({ id: 'event-pending', percentile: null, state: 'pending' }),
      item({ id: 'high-value', percentile: 92, state: 'value' }),
      item({ id: 'event-locked', percentile: null, state: 'locked' }),
    ];
    expect(orderedItems(items).map((i) => i.id)).toEqual([
      'high-value',
      'low-value',
      'event-pending',
      'event-locked',
    ]);
  });

  it('keeps the given order among event-only rows (never ranked against each other)', () => {
    const items = [
      item({ id: 'second', state: 'locked' }),
      item({ id: 'first', state: 'pending' }),
    ];
    expect(orderedItems(items).map((i) => i.id)).toEqual(['second', 'first']);
  });

  it('sorts a null-percentile value row after every ranked value row', () => {
    const items = [
      item({ id: 'ranked', percentile: 50, state: 'value' }),
      item({ id: 'no-data', percentile: null, state: 'value' }),
    ];
    expect(orderedItems(items).map((i) => i.id)).toEqual(['ranked', 'no-data']);
  });
});

describe('ArchetypeList icons', () => {
  const badge = (id: string) => h('svg', { 'data-badge': id });

  it('draws each icon before its name and widens the name column for every row', () => {
    const html = renderToStaticMarkup(
      h(ArchetypeList, {
        items: [
          item({ id: 'dribbler', name: 'Dribbler', percentile: 90, icon: badge('dribbler') }),
          item({ id: 'aerial', name: 'Aerial', percentile: 40 }),
        ],
      })
    );
    expect(html.match(/data-slot="archetype-list-icon"/g)).toHaveLength(2);
    expect(html.indexOf('data-badge="dribbler"')).toBeLessThan(html.indexOf('>Dribbler<'));
    expect(html.match(/grid-template-columns:140px minmax\(0, 1fr\) 56px/g)).toHaveLength(2);
  });

  it('leaves the rows as they were when no item has an icon', () => {
    const html = renderToStaticMarkup(
      h(ArchetypeList, { items: [item({ id: 'aerial', name: 'Aerial', percentile: 40 })] })
    );
    expect(html).not.toContain('archetype-list-icon');
    expect(html).toContain('grid-template-columns:110px minmax(0, 1fr) 56px');
  });
});
