import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LineupPitch, type LineupSlot } from '#/football/compositions/lineup-pitch';
import { getFormationTemplate, IN_POSSESSION_FORMATION_OPTIONS } from './formations';
import {
  LINEUP_ROLE_GROUPS,
  lineupRoleGroup,
  lineupRunDirection,
  lineupRunVectors,
} from './lineup-runs';

describe('role menus', () => {
  it("full backs get Gab's four runs, in his order", () => {
    const group = lineupRoleGroup('LB');
    expect(group?.label).toBe('LB / RB');
    expect(group?.name).toBe('Full Back');
    expect(group?.fromFigma).toBe(true);
    expect(group?.runs.map((r) => r.label)).toEqual([
      'Overlap',
      'Underlap',
      'Hold Width',
      'Invert',
    ]);
    expect(lineupRoleGroup('rb')).toBe(group);
  });

  it('every formation role has a menu', () => {
    const roles = new Set<string>();
    for (const f of [
      '4-3-3',
      '4-4-2',
      '4-2-3-1',
      '4-3-1-2',
      '4-1-4-1',
      '3-5-2',
      '3-4-3',
      '5-3-2',
      '4-5-1',
    ])
      for (const t of getFormationTemplate(f)) roles.add(t.role);
    for (const role of roles) expect(lineupRoleGroup(role), role).toBeDefined();
  });

  it('only the full back list is marked as drawn by Gab', () => {
    expect(LINEUP_ROLE_GROUPS.filter((g) => g.fromFigma).map((g) => g.id)).toEqual(['full-back']);
  });
});

describe('run directions', () => {
  it('resolves by the slot role first, then any menu', () => {
    expect(lineupRunDirection('split-wide', 'CB')).toBe('out');
    expect(lineupRunDirection('split-wide', 'GK')).toBe('wide');
    expect(lineupRunDirection('overlap', 'CM')).toBe('forward');
    expect(lineupRunDirection('nonsense', 'LB')).toBeUndefined();
    expect(lineupRunDirection(undefined, 'LB')).toBeUndefined();
  });

  it('mirrors left and right', () => {
    // Left back (y 15): out is towards y 0, in towards the middle.
    expect(lineupRunVectors('out', 15)).toEqual([{ dx: 0, dy: -1 }]);
    expect(lineupRunVectors('in', 15)).toEqual([{ dx: 0, dy: 1 }]);
    expect(lineupRunVectors('out', 85)).toEqual([{ dx: 0, dy: 1 }]);
    expect(lineupRunVectors('forward-in', 85)[0]!.dy).toBeLessThan(0);
  });

  it('central players drift both ways and have no inside', () => {
    expect(lineupRunVectors('wide', 50)).toHaveLength(2);
    expect(lineupRunVectors('out', 50)).toHaveLength(2);
    expect(lineupRunVectors('in', 50)).toEqual([]);
  });
});

describe('in-possession shapes', () => {
  it('each has eleven slots with a keeper first', () => {
    for (const f of IN_POSSESSION_FORMATION_OPTIONS) {
      const t = getFormationTemplate(f);
      expect(t, f).toHaveLength(11);
      expect(t[0]!.role).toBe('GK');
    }
  });
});

const slots: LineupSlot[] = getFormationTemplate('4-3-3').map((t, i) => ({
  ...t,
  player: { id: `p${i}`, name: `Player ${i}` },
}));

describe('LineupPitch', () => {
  it('draws a run arrow only for a filled slot with a run', () => {
    const withRun = slots.map((s, i) => (i === 1 ? { ...s, run: 'overlap' } : s));
    const html = renderToStaticMarkup(
      createElement(LineupPitch, { slots: withRun, markerStyle: 'tile' })
    );
    expect(html.match(/data-slot="lineup-run-arrow"/g)).toHaveLength(1);
    const empty = withRun.map((s, i) => (i === 1 ? { ...s, player: undefined } : s));
    expect(renderToStaticMarkup(createElement(LineupPitch, { slots: empty }))).not.toContain(
      'lineup-run-arrow'
    );
    expect(
      renderToStaticMarkup(createElement(LineupPitch, { slots: withRun, showRuns: false }))
    ).not.toContain('lineup-run-arrow');
  });

  it('draws on-ball positions only when state is on', () => {
    const moved = slots.map((s, i) => (i === 4 ? { ...s, onBall: { x: 45, y: 60 } } : s));
    const off = renderToStaticMarkup(createElement(LineupPitch, { slots: moved, state: 'off' }));
    const plain = renderToStaticMarkup(createElement(LineupPitch, { slots }));
    expect(off).toBe(plain);
    const on = renderToStaticMarkup(createElement(LineupPitch, { slots: moved, state: 'on' }));
    expect(on).not.toBe(plain);
    expect(on).toContain('cx="45"');
  });
});
