import { createElement, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { OrbitDetailStrip, pairOrbitFaces, singleOrbitFaces } from './similarity-orbit';
import type { OrbitData } from './similarity-orbit-model';

const base = {
  open: true,
  sources: ['https://cdn.test/a.png'],
  title: 'Anastasios Douvikas, Como',
  line: '',
  name: 'Anastasios Douvikas',
  club: 'Como',
  lines: ['82% similar to Haaland'],
  onClose: () => {},
  focusRef: createRef<HTMLDivElement>(),
  slot: 'orbit-detail',
  animate: false,
};

describe('the detail strip', () => {
  it("links the selected player's name to his page", () => {
    const html = renderToStaticMarkup(
      createElement(OrbitDetailStrip, {
        ...base,
        href: '/game/football/player/p1/anastasios-douvikas',
      })
    );
    expect(html).toContain('href="/game/football/player/p1/anastasios-douvikas"');
    expect(html).toMatch(/<a [^>]*data-slot="orbit-detail-name"[^>]*>Anastasios Douvikas<\/a>/);
  });

  it('shows the name as text when there is no page', () => {
    const html = renderToStaticMarkup(createElement(OrbitDetailStrip, base));
    expect(html).not.toContain('orbit-detail-name');
    expect(html).toContain('Anastasios Douvikas');
  });
});

function lowFirst(): OrbitData {
  const members = Array.from({ length: 6 }, (_, i) => ({
    id: `m${i}`,
    name: `Player m${i}`,
    rank: i + 1,
    confidence: (i === 0 ? 'low' : 'high') as 'low' | 'high',
  }));
  return { anchor: { id: 'a', name: 'Anchor' }, plural: '10s', members };
}

describe('low-confidence members', () => {
  it('a low member ranked 1 is not a face, the next member is', () => {
    const ids = singleOrbitFaces(lowFirst(), null).map((f) => f.id);
    expect(ids).toEqual(['m1', 'm2', 'm3']);
  });

  it('without confidence the nearest three are faces', () => {
    const d = lowFirst();
    d.members = d.members.map(({ confidence: _c, ...m }) => m);
    expect(singleOrbitFaces(d, null).map((f) => f.id)).toEqual(['m0', 'm1', 'm2']);
  });

  it('a pair skips a low member too, and keeps a low compared player', () => {
    const d = lowFirst();
    expect(pairOrbitFaces(d, 'm5', '#f00', '#fff', null).map((f) => f.id)).toEqual([
      'm5',
      'm1',
      'm2',
      'm3',
    ]);
    expect(pairOrbitFaces(d, 'm0', '#f00', '#fff', null).map((f) => f.id)).toEqual([
      'm0',
      'm1',
      'm2',
      'm3',
    ]);
  });

  it('a selected low member still shows as a temporary face', () => {
    const faces = singleOrbitFaces(lowFirst(), 'm0');
    expect(faces.map((f) => f.id)).toEqual(['m1', 'm2', 'm3', 'm0']);
  });
});
