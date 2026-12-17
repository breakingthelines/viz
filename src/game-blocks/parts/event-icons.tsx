import { useId } from 'react';
import type { TimelineRow } from './timeline-model';

/**
 * The glyphs on a match page's timeline list, one per kind of row. The ball,
 * monitor, arrows and boot are Phosphor's (MIT), the set the match page's
 * header and scorer list draw, inlined here so the block adds no dependency
 * and a saved image needs no icon font. Cards are drawn as rectangles in the
 * block's card colours, as the match page's timeline draws them.
 *
 * - goal and penalty: the filled ball;
 * - own goal: the ball outlined (the strip's hollow ring);
 * - missed penalty: the ball dimmed with a slash through it;
 * - assist: the boot, small, before "Assist X";
 * - yellow, red: a card; second yellow: a red card over a yellow one;
 * - substitution: the two arrows; VAR: the monitor.
 */
const BALL_FILL =
  'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm8,39.38,24.79-17.05a88.41,88.41,0,0,1,36.18,27l-8,26.94c-.2,0-.41.1-.61.17l-22.82,7.41a7.59,7.59,0,0,0-1,.4L136,88.62c0-.2,0-.41,0-.62V64C136,63.79,136,63.58,136,63.38ZM95.24,46.33,120,63.38c0,.2,0,.41,0,.62V88c0,.21,0,.42,0,.62L91.44,108.29a7.59,7.59,0,0,0-1-.4l-22.82-7.41c-.2-.07-.41-.12-.61-.17l-8-26.94A88.41,88.41,0,0,1,95.24,46.33Zm-13,129.09H53.9a87.4,87.4,0,0,1-13.79-43.07l22-16.88a5.77,5.77,0,0,0,.58.22l22.83,7.42a7.83,7.83,0,0,0,.93.22l10.79,31.42c-.15.18-.3.36-.44.55L82.7,174.71A7.8,7.8,0,0,0,82.24,175.42ZM150.69,213a88.16,88.16,0,0,1-45.38,0L95.25,184.6c.13-.16.27-.31.39-.48l14.11-19.42a7.66,7.66,0,0,0,.46-.7h35.58a7.66,7.66,0,0,0,.46.7l14.11,19.42c.12.17.26.32.39.48Zm23.07-37.61a7.8,7.8,0,0,0-.46-.71L159.19,155.3c-.14-.19-.29-.37-.44-.55l10.79-31.42a7.83,7.83,0,0,0,.93-.22l22.83-7.42a5.77,5.77,0,0,0,.58-.22l22,16.88a87.4,87.4,0,0,1-13.79,43.07Z';
const MONITOR =
  'M168,224a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,224ZM232,64V176a24,24,0,0,1-24,24H48a24,24,0,0,1-24-24V64A24,24,0,0,1,48,40H208A24,24,0,0,1,232,64Zm-68,56a8,8,0,0,0-3.41-6.55l-40-28A8,8,0,0,0,108,92v56a8,8,0,0,0,12.59,6.55l40-28A8,8,0,0,0,164,120Z';
const ARROWS =
  'M216.49,184.49l-32,32a12,12,0,0,1-17-17L179,188H48a12,12,0,0,1,0-24H179l-11.52-11.51a12,12,0,0,1,17-17l32,32A12,12,0,0,1,216.49,184.49Zm-145-64a12,12,0,0,0,17-17L77,92H208a12,12,0,0,0,0-24H77L88.49,56.49a12,12,0,0,0-17-17l-32,32a12,12,0,0,0,0,17Z';
const BOOT =
  'M228.65,129.11l-60.73-20.24a24,24,0,0,1-14.32-13L130.39,41.6s0-.07,0-.1A16,16,0,0,0,110.25,33L34.53,60.49A16.05,16.05,0,0,0,24,75.53V192a16,16,0,0,0,16,16H240a16,16,0,0,0,16-16V167.06A40,40,0,0,0,228.65,129.11ZM115.72,48l7.11,16.63-21.56,7.85A8,8,0,0,0,104,88a7.91,7.91,0,0,0,2.73-.49l22.4-8.14,4.74,11.07-16.6,6A8,8,0,0,0,120,112a7.91,7.91,0,0,0,2.73-.49l17.6-6.4a40.24,40.24,0,0,0,7.68,10l-14.74,5.36A8,8,0,0,0,136,136a8.14,8.14,0,0,0,2.73-.48l28-10.18,56.87,18.95A24,24,0,0,1,238.93,160H40V75.53ZM40,192h0V176H240v16Z';

/** What a row's icon is, for the tests and the aria text: one name per glyph. */
export type EventIconKind =
  | 'goal'
  | 'penalty'
  | 'own-goal'
  | 'missed-penalty'
  | 'yellow-card'
  | 'red-card'
  | 'second-yellow'
  | 'substitution'
  | 'var';

export function eventIconKind(r: Pick<TimelineRow, 'kind' | 'second'>): EventIconKind {
  switch (r.kind) {
    case 'goal':
      return 'goal';
    case 'pen':
      return 'penalty';
    case 'og':
      return 'own-goal';
    case 'penmiss':
      return 'missed-penalty';
    case 'yellow':
      return 'yellow-card';
    case 'red':
      return r.second ? 'second-yellow' : 'red-card';
    case 'sub':
      return 'substitution';
    case 'var':
      return 'var';
  }
}

const YELLOW = 'var(--btl-block-card-yellow)';
const RED = 'var(--btl-block-card-red)';

/** The row's glyph in a square `size` px box, drawn in the block's inks. */
export function EventIcon({ kind, size }: { kind: EventIconKind; size: number }) {
  const mask = useId();
  const svg = (children: React.ReactNode, viewBox = '0 0 256 256') => (
    <svg
      data-event-icon={kind}
      width={size}
      height={size}
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {children}
    </svg>
  );
  switch (kind) {
    case 'goal':
    case 'penalty':
      return svg(<path d={BALL_FILL} fill="var(--btl-block-ink-1)" />);
    case 'own-goal':
      // The ball drawn in line: the strip's hollow ring for an own goal.
      return svg(
        <g fill="none" stroke="var(--btl-block-ink-1)" strokeWidth="16" strokeLinejoin="round">
          <circle cx="128" cy="128" r="96" />
          <path d="M128 92L162 117L149 157H107L94 117Z" />
          <path d="M128 92V36M162 117L212 100M149 157L180 200M107 157L76 200M94 117L44 100" />
        </g>
      );
    case 'missed-penalty':
      return svg(
        <>
          <mask id={mask}>
            <rect width="256" height="256" fill="white" />
            <path d="M44 212L212 44" stroke="black" strokeWidth="44" strokeLinecap="round" />
          </mask>
          <path d={BALL_FILL} fill="var(--btl-block-ink-3)" mask={`url(#${mask})`} />
          <path
            d="M44 212L212 44"
            stroke="var(--btl-block-ink-1)"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </>
      );
    case 'yellow-card':
      return svg(<rect x="76" y="40" width="104" height="176" rx="14" fill={YELLOW} />);
    case 'red-card':
      return svg(<rect x="76" y="40" width="104" height="176" rx="14" fill={RED} />);
    case 'second-yellow':
      return svg(
        <>
          <mask id={mask}>
            <rect width="256" height="256" fill="white" />
            <rect x="84" y="28" width="136" height="184" rx="26" fill="black" />
          </mask>
          <rect
            x="36"
            y="56"
            width="104"
            height="160"
            rx="14"
            fill={YELLOW}
            mask={`url(#${mask})`}
          />
          <rect x="96" y="40" width="112" height="160" rx="14" fill={RED} />
        </>
      );
    case 'substitution':
      return svg(<path d={ARROWS} fill="var(--btl-block-ink-2)" />);
    case 'var':
      return svg(<path d={MONITOR} fill="var(--btl-block-ink-2)" />);
  }
}

/** The boot before an "Assist X" line, in the grey of that line. */
export function AssistIcon({ size }: { size: number }) {
  return (
    <svg
      data-event-icon="assist"
      width={size}
      height={size}
      viewBox="0 0 256 256"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path d={BOOT} fill="currentColor" />
    </svg>
  );
}
