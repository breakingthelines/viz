import type { PitchOrientation } from '#/football/primitives/pitch';

/** Bands along the length of the pitch (goal to goal). */
export const ZONE_BANDS = 6;
/** Channels across the width of the pitch (touchline to touchline). */
export const ZONE_CHANNELS = 3;

/**
 * One cell of the 18-zone grid, in the pitch's authored 0 to 100 space
 * (x: own goal line 0 to opposition goal line 100, y: left touchline 0 to
 * right touchline 100).
 */
export interface PitchZone {
  /** 1 to 18. */
  zone: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * The 18 zones, numbered as Figma 3444:8786 draws them with own goal at the
 * bottom: 1, 2, 3 left to right in the band at the own-goal end, then 4 to 6,
 * and so on to 16, 17, 18 in the band at the opposition end.
 */
export const EIGHTEEN_ZONES: readonly PitchZone[] = Array.from(
  { length: ZONE_BANDS * ZONE_CHANNELS },
  (_, i) => {
    const band = Math.floor(i / ZONE_CHANNELS);
    const channel = i % ZONE_CHANNELS;
    return {
      zone: i + 1,
      x0: (band * 100) / ZONE_BANDS,
      x1: ((band + 1) * 100) / ZONE_BANDS,
      y0: (channel * 100) / ZONE_CHANNELS,
      y1: ((channel + 1) * 100) / ZONE_CHANNELS,
    };
  }
);

/** The zone containing a point in authored pitch space (clamped to the pitch). */
export function zoneAt(x: number, y: number): number {
  const band = Math.min(ZONE_BANDS - 1, Math.max(0, Math.floor((x / 100) * ZONE_BANDS)));
  const channel = Math.min(ZONE_CHANNELS - 1, Math.max(0, Math.floor((y / 100) * ZONE_CHANNELS)));
  return band * ZONE_CHANNELS + channel + 1;
}

export const ZONE_LINE_COLOR = 'rgba(255, 255, 255, 0.1)';

export interface PitchZonesProps {
  orientation: PitchOrientation;
  /** Maps authored pitch space to the SVG's screen space (the pitch's own `toScreen`). */
  project: (x: number, y: number) => { x: number; y: number };
}

/**
 * The 18-zone overlay: the 5 band dividers and 2 channel dividers as 0.5px
 * dashed lines (screen pixels, whatever the pitch scale). No fill, no numbers.
 */
export function PitchZones({ orientation, project }: PitchZonesProps) {
  const lines: { key: string; x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let b = 1; b < ZONE_BANDS; b++) {
    const x = (b * 100) / ZONE_BANDS;
    const p1 = project(x, 0);
    const p2 = project(x, 100);
    lines.push({ key: `band-${b}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
  }
  for (let c = 1; c < ZONE_CHANNELS; c++) {
    const y = (c * 100) / ZONE_CHANNELS;
    const p1 = project(0, y);
    const p2 = project(100, y);
    lines.push({ key: `channel-${c}`, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
  }
  return (
    <g
      data-slot="pitch-zones"
      data-orientation={orientation}
      stroke={ZONE_LINE_COLOR}
      strokeWidth="0.5px"
      strokeDasharray="4 4"
      fill="none"
      style={{ pointerEvents: 'none' }}
    >
      {lines.map(({ key, ...l }) => (
        <line key={key} {...l} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
}
