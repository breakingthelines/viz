import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { WHEEL_EXAMPLE } from '../fixtures/index';
import { gatedValuesFromJson, toGameBlockConfig } from '../to-config';
import type { GameBlockConfig, GameBlockLook, GatedCellValue } from '../types';
import { GameBlockValuesProvider } from '../values';
import { GameBlockView, SUPPORTED_DATA_VERSION } from '../view';
import { groupLabel, lowerFirst, ordinal, pickHighlight } from './percentile-wheel';
import { askedLook } from '../fixtures/look';

function config(patch: Partial<GameBlockConfig> = {}): GameBlockConfig {
  const res = toGameBlockConfig(WHEEL_EXAMPLE);
  if (!res.ok) throw new Error('fixture did not map');
  return { ...res.config, ...patch };
}

const PRO = gatedValuesFromJson(WHEEL_EXAMPLE.gated);
const FREE: Record<string, GatedCellValue> = Object.fromEntries(
  Object.keys(PRO).map((k) => [k, { state: 'locked' } as GatedCellValue])
);

function render(c: GameBlockConfig, values?: Record<string, GatedCellValue>) {
  const view = h(GameBlockView, { config: c });
  if (!values) return renderToStaticMarkup(view);
  return renderToStaticMarkup(
    h(GameBlockValuesProvider, { initial: { [c.snapshotId]: values }, children: view })
  );
}

describe('Percentile wheel block', () => {
  it('draws the wedges with no percentile numbers and no median ring', () => {
    const html = render(config(), PRO);
    expect(html).toContain('btl-pw-slc');
    expect(html).not.toContain('data-median');
    expect(html).not.toContain('class="btl-pw-tip');
  });

  const rows = (patch: Partial<GameBlockConfig['options']> = {}) =>
    config({ options: { ...config().options, view: 'wheel', ...patch } });

  it('draws no ordinal, median or pool count in any view', () => {
    for (const view of ['wheel', 'wheel_rows', 'compact', 'rows']) {
      const html = render(config({ options: { ...config().options, view } }), PRO);
      expect(html).not.toMatch(/\b\d+(st|nd|rd|th)\b/);
      expect(html).not.toContain('Median');
      expect(html).not.toContain('vs 41');
    }
  });

  it('compact (card sets): the wheel only, no lead stat and no rows', () => {
    const html = render(config({ options: { ...config().options, view: 'compact' } }), PRO);
    expect(html).toContain('btl-pw-slc');
    expect(html).not.toContain('2.62');
    expect(html).not.toContain('data-wheel-pool');
    expect(html).not.toContain('data-block-anchor="hero"');
  });

  it('by default draws the wheel and every per 90 value under the pool, no lead stat', () => {
    const html = render(config(), PRO);
    expect(html).toContain('btl-pw-slc');
    expect(html).toContain('2.62');
    expect(html).not.toContain('data-block-anchor="hero"');
    expect(html).toMatch(/vs Premier League wingers(<!-- -->)?, per 90/);
    expect(html).not.toContain('data-block-locked-note');
    expect(html).not.toContain('data-cell-state');
  });

  it('locks paid values for a free reader and draws no ordinal in their place', () => {
    const html = render(rows(), FREE);
    expect(html).not.toContain('2.62');
    expect(html).not.toContain('94th');
    expect(html).toContain('data-cell-state="locked"');
    expect(html).toContain('Per 90 figures are for Pro readers.');
    expect(html).toContain('See plans');
  });

  it('renders pending on the server, with no paid figure and no locked note', () => {
    const html = render(rows());
    expect(html).not.toContain('2.62');
    expect(html).toContain('data-cell-state="pending"');
    expect(html).not.toContain('data-block-locked-note');
  });

  it('has no default prose: title, context, figures and short labels only', () => {
    const html = render(config(), PRO);
    expect(html).toContain('Bukayo Saka');
    expect(html).not.toMatch(/The median among|is in the|percentile\./);
  });

  it('shows the subheading only when one is set', () => {
    expect(render(config(), PRO)).not.toContain('Arsenal creator');
    expect(render(config({ subheading: 'Arsenal creator in chief' }), PRO)).toContain(
      'Arsenal creator in chief'
    );
  });

  it('keeps the BTL footer out of the drawn block; it shows only in a picture', () => {
    const html = render({ ...rows(), look: 'poster' }, PRO);
    expect(html).toMatch(/<footer data-block-colophon="" style="display:none/);
    expect(html).toMatch(/data-block-brand="" style="display:none/);
  });

  it('draws in every look with the BTL colophon and no API-Football mark', () => {
    for (const look of ['editorial', 'poster', 'annotated'] as GameBlockLook[]) {
      const html = render({ ...rows(), look }, PRO);
      expect(askedLook(html)).toBe(look);
      expect(html).toContain('aria-label="Breaking The Lines"');
      expect(html).not.toContain('API-Football');
      expect(html).toContain('2.62');
    }
  });

  it('asks for an update for a newer data version or an unknown type', () => {
    expect(render(config({ dataVersion: SUPPORTED_DATA_VERSION + 1 }))).toContain(
      'Update to see this block'
    );
    expect(render(config({ blockType: 'not-a-block' as GameBlockConfig['blockType'] }))).toContain(
      'Update to see this block'
    );
  });

  it('formats short labels', () => {
    expect(ordinal(94)).toBe('94th');
    expect(ordinal(92)).toBe('92nd');
    expect(ordinal(11)).toBe('11th');
    expect(ordinal(21)).toBe('21st');
    expect(lowerFirst('Key passes')).toBe('key passes');
    expect(lowerFirst('xG')).toBe('xG');
    expect(lowerFirst('PPDA')).toBe('PPDA');
    expect(groupLabel('Premier League wingers with 900 or more minutes', 41)).toBe(
      'vs Premier League wingers'
    );
  });

  it('picks the author highlight, else the highest percentile', () => {
    const metrics = (config().data as { metrics: { key: string }[] }).metrics;
    expect(pickHighlight(metrics, 'shots')?.key).toBe('shots');
    expect(pickHighlight(metrics, undefined)?.key).toBe('key');
  });
});
