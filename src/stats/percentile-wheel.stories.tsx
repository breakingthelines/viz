import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { PercentileWheel, type PercentileWheelProps } from './percentile-wheel';
import type { StatMetric } from './stat-metric';
import { MIN_LABEL_GAP_EM, OUTER_RADIUS } from './percentile-wheel-geometry';
import { interWidth } from './inter-width';
import {
  COMPARISON,
  GROUP_ORDER,
  SUBJECT_METRICS,
  LIVE_GROUP_ORDER,
  LIVE_METRICS,
  withEventMetrics,
} from './percentile-wheel.fixture';

/**
 * Drawn to the approved mock (`scratchpad/prof/wheel2.py`, `wheel()`): the
 * subject's per-90 percentiles against Eredivisie midfielders, a comparison
 * player's outline, and the event-data board's pending wedges. Labels follow
 * the arc outside each wedge, with a named arc per family outside them.
 */

function ordinal(n: number) {
  const r = n % 100;
  return `${n}${r >= 10 && r <= 20 ? 'th' : (({ 1: 'st', 2: 'nd', 3: 'rd' } as const)[n % 10] ?? 'th')}`;
}

function fmt(v: number | null, unit: StatMetric['unit']) {
  if (v === null) return '';
  return unit === 'percent' ? `${Math.round(v)}%` : v.toFixed(2);
}

/**
 * A plain readout above the wheel, as the Stats panel shows one. The readout
 * is the live region (spec §4.2), so the wheel's own is off.
 */
function Panel(props: PercentileWheelProps & { width?: number }) {
  const { width = 720, ...wheel } = props;
  const [key, setKey] = useState<string | null>(null);
  const m = wheel.metrics.find((x) => x.key === key);
  let line = '';
  if (m && (m.state === 'pending' || m.state === 'locked')) line = `${m.label}, event data`;
  else if (m && m.percentile !== null) {
    line = `${m.label} ${fmt(m.value, m.unit)}, ${ordinal(m.percentile)} percentile, median ${fmt(m.median, m.unit)}`;
    const c = wheel.comparison?.percentiles[m.key];
    if (wheel.comparison && c != null) line += `. ${wheel.comparison.name}, ${ordinal(c)}`;
  }
  return (
    <div
      style={{
        background: '#151515',
        padding: 16,
        width,
        boxSizing: 'border-box',
      }}
    >
      <div
        data-testid="readout"
        aria-live="polite"
        style={{
          minHeight: 20,
          fontSize: 14,
          color: '#fff',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {line}
      </div>
      <PercentileWheel
        announce={false}
        {...wheel}
        onFocus={(k) => {
          setKey(k);
          wheel.onFocus?.(k);
        }}
      />
    </div>
  );
}

const meta = {
  title: 'Stats/PercentileWheel',
  component: PercentileWheel,
  render: (args) => <Panel {...args} />,
  parameters: { layout: 'centered', backgrounds: { default: 'dark' } },
  tags: ['autodocs'],
  args: {
    metrics: SUBJECT_METRICS,
    groupOrder: GROUP_ORDER,
    ariaLabel: 'Percentile wheel for Example Player',
  },
} satisfies Meta<typeof PercentileWheel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Subject: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', {
      name: 'Percentile wheel for Example Player',
    });
    const root = group as HTMLElement;

    // Hover a wedge: it stays, the rest dims, the readout follows.
    const hit = root.querySelector('.btl-pw-hit[data-k="key"]')!;
    await userEvent.hover(hit);
    await waitFor(() => expect(root.classList.contains('btl-pw-focus')).toBe(true));
    expect(root.querySelector('.btl-pw-solo[data-k="key"]')!.classList.contains('btl-pw-on')).toBe(
      true
    );
    expect(root.querySelector('.btl-pw-solo[data-k="npg"]')!.classList.contains('btl-pw-on')).toBe(
      false
    );
    await expect(canvas.getByTestId('readout')).toHaveTextContent(
      'Key passes 1.93, 89th percentile'
    );
    await userEvent.unhover(hit);
    await waitFor(() => expect(root.classList.contains('btl-pw-focus')).toBe(false));

    // Keyboard: arrows walk the wedges clockwise from the top, Escape clears.
    root.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByTestId('readout')).toHaveTextContent('Non-penalty goals');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByTestId('readout')).toHaveTextContent('Shots 1.36');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(canvas.getByTestId('readout')).toHaveTextContent('Duel win %');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByTestId('readout').textContent).toBe(''));
    expect(root.classList.contains('btl-pw-focus')).toBe(false);
  },
};

export const Compare: Story = {
  args: { comparison: COMPARISON },
  play: async ({ canvasElement }) => {
    const ovl = canvasElement.querySelectorAll('.btl-pw-ovl');
    await expect(ovl.length).toBe(14);
    const sotp = canvasElement.querySelector('.btl-pw-ovl[data-k="sotp"]') as SVGPathElement;
    await expect(getComputedStyle(sotp).fill).toBe('none');
  },
};

const EVENT_KEYS = ['npxg', 'tib', 'xa', 'sca', 'ppa', 'prgp', 'f3', 'prgc'];

/** Event wedges: dashed, no number, and the readout says "event data". */
async function checkEventWedges(canvasElement: HTMLElement, state: 'pending' | 'locked') {
  const canvas = within(canvasElement);
  const dashed = canvasElement.querySelectorAll(`.btl-pw-slc[data-state="${state}"]`);
  await expect(dashed.length).toBe(8);
  for (const el of dashed) {
    await expect(el.getAttribute('stroke-dasharray')).toBe('3 3');
    await expect(getComputedStyle(el).fill).toBe('none');
  }
  for (const k of EVENT_KEYS) {
    await expect(canvasElement.querySelector(`.btl-pw-tip[data-k="${k}"]`)).toBeNull();
    await expect(canvasElement.querySelector(`.btl-pw-ovl[data-k="${k}"]`)).toBeNull();
  }
  for (const layer of canvasElement.querySelectorAll('.btl-pw-w, .btl-pw-n')) {
    await expect(layer.querySelectorAll('.btl-pw-tip').length).toBe(14);
  }
  const hit = canvasElement.querySelector('.btl-pw-hit[data-k="prgp"]')!;
  await userEvent.hover(hit);
  await expect(canvas.getByTestId('readout')).toHaveTextContent('Progressive passes, event data');
  await userEvent.unhover(hit);
}

export const Event: Story = {
  args: { metrics: withEventMetrics('pending') },
  play: ({ canvasElement }) => checkEventWedges(canvasElement, 'pending'),
};

export const Locked: Story = {
  args: { metrics: withEventMetrics('locked') },
  play: ({ canvasElement }) => checkEventWedges(canvasElement, 'locked'),
};

/**
 * The labels as the browser draws them on their arcs, in the layer on show:
 * each one's real text length against the width the layout planned for, and
 * the clear angle to the next label, at the label band's inner edge.
 */
function measureLabels(root: Element) {
  const svg = root.querySelector('svg')!;
  const vb = svg.viewBox.baseVal;
  const cx = vb.x + vb.width / 2;
  const cy = vb.y + vb.height / 2;
  const layer = [...root.querySelectorAll<SVGGElement>('.btl-pw-w, .btl-pw-n')].find(
    (g) => getComputedStyle(g).display !== 'none'
  )!;
  const texts = [...layer.querySelectorAll<SVGTextElement>('text.btl-pw-lab')];
  const size = Number(texts[0].getAttribute('font-size'));
  const deg = (p: DOMPoint) => (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI;
  const spans = texts.map((t) => {
    const a = deg(t.getStartPositionOfChar(0));
    const b = deg(t.getEndPositionOfChar(t.getNumberOfChars() - 1));
    // Clockwise start and length: the bottom half runs counter-clockwise.
    const d = (((b - a) % 360) + 360) % 360;
    return d > 180 ? { start: b, d: 360 - d } : { start: a, d };
  });
  const inner = OUTER_RADIUS + 9;
  const gaps = spans.map((s, i) => {
    const n = spans[(i + 1) % spans.length];
    const g = (((n.start - (s.start + s.d)) % 360) + 360) % 360;
    return {
      pair: `${texts[i].textContent} / ${texts[(i + 1) % texts.length].textContent}`,
      g: (g * Math.PI * inner) / 180,
    };
  });
  const widths = texts.map((t) => ({
    text: t.textContent ?? '',
    drawn: t.getComputedTextLength(),
    planned: interWidth(t.textContent ?? '', size, 600),
  }));
  return { layer, size, gaps, widths };
}

async function checkLabelsClear(root: Element, count: number) {
  const { size, gaps, widths } = measureLabels(root);
  await expect(widths.length).toBe(count);
  // Every label is drawn whole (a textPath drops what runs off its arc) and
  // no wider than the layout planned for, give or take 1% of kerning and
  // the whole-pixel glyph advances a small rendered size snaps to.
  for (const w of widths) {
    await expect(w.drawn, w.text).toBeGreaterThan(0);
    await expect(w.drawn, w.text).toBeLessThanOrEqual(w.planned * 1.01 + 2);
  }
  for (const { pair, g } of gaps) {
    await expect(g, pair).toBeGreaterThanOrEqual(MIN_LABEL_GAP_EM * size);
  }
}

/** The 22-metric event wheel at phone width: every label clear of its neighbours. */
export const EventNarrow: Story = {
  args: { metrics: withEventMetrics('pending'), labels: 'short' },
  render: (args) => <Panel {...args} width={358} />,
  play: ({ canvasElement }) => checkLabelsClear(canvasElement.querySelector('.btl-pw')!, 22),
};

/**
 * An archetype's metrics lit (Ball Winner's tackles and interceptions,
 * resolved to wheel keys); hover takes over and hands focus back on leave.
 */
export const Focused: Story = {
  args: { focusKeys: ['tkl', 'int'] },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.btl-pw') as HTMLElement;
    const lit = () =>
      [...root.querySelectorAll('.btl-pw-solo.btl-pw-on')].map((el) => el.getAttribute('data-k'));
    await expect(root.classList.contains('btl-pw-focus')).toBe(true);
    await expect(lit()).toEqual(['tkl', 'int']);

    const hit = root.querySelector('.btl-pw-hit[data-k="npg"]')!;
    await userEvent.hover(hit);
    await waitFor(() => expect(lit()).toEqual(['npg']));
    await userEvent.unhover(hit);
    await waitFor(() => expect(lit()).toEqual(['tkl', 'int']));
    await expect(root.classList.contains('btl-pw-focus')).toBe(true);
  },
};

/** The export card: static, long labels at any width, an image with a name, no interaction. */
export const Social: Story = {
  args: { variant: 'social', comparison: COMPARISON },
  render: (args) => (
    <div style={{ background: '#151515', padding: 16, width: 952 }}>
      <PercentileWheel {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('img', { name: 'Percentile wheel for Example Player' })
    ).toBeTruthy();
    await expect(canvas.queryByRole('group')).toBeNull();
    const root = canvasElement.querySelector('.btl-pw') as HTMLElement;
    await expect(root.hasAttribute('tabindex')).toBe(false);
    await expect(root.querySelector('.btl-pw-hit')).toBeNull();
    await expect(root.querySelector('[aria-live]')).toBeNull();
    await expect(root.classList.contains('btl-pw-static')).toBe(true);
    // Desktop label sizes only, on their arcs, with the family names outside.
    await expect(root.querySelector('.btl-pw-n')).toBeNull();
    await expect(getComputedStyle(root.querySelector('.btl-pw-w')!).display).not.toBe('none');
    await expect(root.querySelectorAll('[data-family]').length).toBe(5);
    await checkLabelsClear(root, 14);
    const slc = root.querySelector('.btl-pw-slc') as SVGPathElement;
    await expect(getComputedStyle(slc).animationName).toBe('none');
    await expect(root.querySelectorAll('.btl-pw-ovl').length).toBe(14);
  },
};

export const Narrow: Story = {
  args: { labels: 'short', comparison: COMPARISON },
  render: (args) => <Panel {...args} width={358} />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.btl-pw')!;
    await expect(root.querySelector('.btl-pw-w')).toBeNull();
    await expect(getComputedStyle(root.querySelector('.btl-pw-n')!).display).not.toBe('none');
    await checkLabelsClear(root, 14);
    // Tap: a second tap on the same wedge clears it.
    const hit = canvasElement.querySelector('.btl-pw-hit[data-k="npg"]')!;
    await userEvent.pointer({ keys: '[TouchA]', target: hit });
    await waitFor(() =>
      expect(canvasElement.querySelector('.btl-pw')!.classList.contains('btl-pw-focus')).toBe(true)
    );
    await userEvent.pointer({ keys: '[TouchA]', target: hit });
    await waitFor(() =>
      expect(canvasElement.querySelector('.btl-pw')!.classList.contains('btl-pw-focus')).toBe(false)
    );
  },
};

/**
 * The live template's six wheel families, Duels on their own (Discipline has
 * no wheel metric, so the Stats tab leaves it out), at phone width: every
 * label in full, including "Interceptions", clear of its neighbours.
 */
export const PhoneLiveFamilies: Story = {
  args: {
    metrics: LIVE_METRICS,
    groupOrder: LIVE_GROUP_ORDER,
    labels: 'short',
    comparison: COMPARISON,
  },
  render: (args) => <Panel {...args} width={358} />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.btl-pw')!;
    await checkLabelsClear(root, 14);
    const { widths } = measureLabels(root);
    await expect(widths.map((w) => w.text)).toContain('Interceptions');
  },
};

/**
 * Filled comparison (owner, 2026-12-18): one filled shape per player, no
 * numbers; hover or tap on a metric lights its sector and opens a callout
 * with each player's percentile, their names linking to profiles.
 */
export const FilledComparison: Story = {
  args: {
    comparison: { ...COMPARISON, label: 'Rogers', href: '/rogers' },
    comparisonStyle: 'filled',
    subject: { label: 'Palmer', href: '/palmer' },
  },
  render: (args) => <Panel {...args} width={720} />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.btl-pw') as HTMLElement;
    await expect(root.querySelectorAll('.btl-pw-fill').length).toBe(2);
    await expect(root.querySelector('.btl-pw-tip')).toBeNull();
    await expect(root.querySelector('.btl-pw-callout')).toBeNull();

    const hit = root.querySelector('.btl-pw-hit[data-k="dw"]')!;
    await userEvent.hover(hit);
    const callout = await waitFor(() => {
      const el = root.querySelector('.btl-pw-callout') as HTMLElement;
      expect(el).toBeTruthy();
      return el;
    });
    await expect(callout.textContent).toContain('Duels won');
    await expect(callout.textContent).toContain('Palmer, 67th percentile');
    await expect(callout.textContent).toContain('Rogers, ');
    await expect(callout.querySelector('a[href="/palmer"]')?.textContent).toBe('Palmer');
    await expect(callout.querySelector('a[href="/rogers"]')?.textContent).toBe('Rogers');
    await expect(root.querySelectorAll('.btl-pw-band').length).toBe(1);
    await expect(root.querySelector('.btl-pw-lab.btl-pw-on')?.getAttribute('data-k')).toBe('dw');
    // Inside the wheel.
    const r = callout.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    await expect(r.left).toBeGreaterThanOrEqual(box.left);
    await expect(r.right).toBeLessThanOrEqual(box.right + 1);
    await expect(r.bottom).toBeLessThanOrEqual(box.bottom + 1);

    await userEvent.unhover(hit);
    await waitFor(() => expect(root.querySelector('.btl-pw-callout')).toBeNull());

    // Keyboard focus works as hover does.
    root.focus();
    await userEvent.keyboard('{Home}');
    await waitFor(() =>
      expect(root.querySelector('.btl-pw-callout')?.textContent).toContain('NP goals')
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(root.querySelector('.btl-pw-callout')).toBeNull());
  },
};

export const FilledComparisonTap: Story = {
  args: {
    comparison: { ...COMPARISON, label: 'Rogers' },
    comparisonStyle: 'filled',
    subject: { label: 'Palmer' },
    labels: 'short',
  },
  render: (args) => <Panel {...args} width={358} />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.btl-pw') as HTMLElement;
    const hit = root.querySelector('.btl-pw-hit[data-k="drs"]')!;
    await userEvent.pointer({ keys: '[TouchA]', target: hit });
    await waitFor(() =>
      expect(root.querySelector('.btl-pw-callout')?.textContent).toContain('Dribbles')
    );
    const r = root.querySelector('.btl-pw-callout')!.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    await expect(r.left).toBeGreaterThanOrEqual(box.left);
    await expect(r.right).toBeLessThanOrEqual(box.right + 1);
    await userEvent.pointer({ keys: '[TouchA]', target: hit });
    await waitFor(() => expect(root.querySelector('.btl-pw-callout')).toBeNull());
  },
};
