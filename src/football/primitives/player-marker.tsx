import { useId, useState } from 'react';
import { cn } from '#/lib/utils';
import { monogram } from '#/football/lib/player-name';
import { finite, finitePositive } from '#/football/lib/finite';
import type { PitchCoordinates } from '#/football/types';

export interface PlayerMarkerProps {
  /** Position on the pitch (0-100 scale) */
  position: PitchCoordinates;
  /** Marker size (radius in viewBox units) */
  size?: number;
  /** Marker fill color */
  color?: string;
  /** Marker border color */
  strokeColor?: string;
  /** Player number to display */
  number?: number;
  /** Player name (for tooltip/accessibility) */
  name?: string;
  /** Additional CSS classes for the group */
  className?: string;
  /** Click handler */
  onClick?: () => void;
  /** Whether marker is selected/highlighted */
  selected?: boolean;
  /** Opacity (0-1) */
  opacity?: number;
  /**
   * Visual variant. 'confirmed' (default) renders solid stroke. 'predicted'
   * renders dashed stroke + ~60% opacity, signalling the marker reflects a
   * derived lineup (e.g. last-played XI for a SCHEDULED match) rather than
   * a confirmed team sheet.
   */
  variant?: 'confirmed' | 'predicted';
  /**
   * `'disc'` (default) is the circle marker every existing surface draws.
   * `'tile'` is the lineup builder tile (Figma 3444:9351): a dark rounded
   * card holding a square photo and the surname. `size` stays the marker
   * radius, so the tile's photo side is `size * 2`.
   */
  markerStyle?: 'disc' | 'tile';
  /** Photo URL, tile style only. */
  imageUrl?: string;
  /** Tile number text colour. Defaults to white. */
  numberColor?: string;
}

/** Figma px per tile unit: the photo is 64px in the 3444:9351 frame. */
const TILE_PHOTO_PX = 64;
const TILE_PAD = 4 / TILE_PHOTO_PX;
const TILE_GAP = 6 / TILE_PHOTO_PX;
const TILE_BOTTOM = 6 / TILE_PHOTO_PX;
/** Name font as a fraction of the photo side: 14px on a 64px photo. */
export const TILE_NAME_FONT_RATIO = 14 / TILE_PHOTO_PX;

/** Tile geometry for a photo side `photo` and a name of `nameWidth`, all in viewBox units. */
export function tileGeometry(photo: number, nameFontSize: number, nameWidth: number) {
  const pad = photo * TILE_PAD;
  const width = Math.max(photo + pad * 2, nameWidth + pad * 2);
  const nameRow = nameFontSize * 1.2;
  const height = pad + photo + photo * TILE_GAP + nameRow + photo * TILE_BOTTOM;
  return {
    width,
    height,
    pad,
    nameRow,
    /** Top of the tile relative to the photo centre. */
    top: -(photo / 2 + pad),
    nameY: photo / 2 + photo * TILE_GAP + nameRow / 2,
    radius: (8 / TILE_PHOTO_PX) * photo,
    photoRadius: (4 / TILE_PHOTO_PX) * photo,
    border: (2 / TILE_PHOTO_PX) * photo,
  };
}

export interface PlayerTileProps {
  /** Photo centre, in the parent SVG's user units. */
  cx: number;
  cy: number;
  /** Photo side. */
  photo: number;
  name: string;
  /** Name as drawn (already fitted by the caller); defaults to `name`. */
  label?: string;
  /** Width of the drawn label, for the tile width. */
  labelWidth?: number;
  nameFontSize?: number;
  imageUrl?: string;
  content?: 'headshot' | 'number';
  number?: number;
  color: string;
  numberColor?: string;
  labelColor?: string;
  pointerEvents?: 'none' | 'auto';
}

/**
 * The lineup tile: grey-100 card, 1px white 5% border, radius 8, square
 * photo with a 2px white border over a white backing, surname below. Number
 * mode fills the square with `color` and prints the squad number.
 */
export function PlayerTile({
  cx,
  cy,
  photo,
  name,
  label,
  labelWidth,
  nameFontSize,
  imageUrl,
  content = 'headshot',
  number,
  color,
  numberColor = 'white',
  labelColor = 'white',
  pointerEvents = 'auto',
}: PlayerTileProps) {
  const clipId = useId();
  const [failed, setFailed] = useState(false);
  const font = nameFontSize ?? photo * TILE_NAME_FONT_RATIO;
  const text = label ?? name;
  const g = tileGeometry(photo, font, labelWidth ?? text.length * font * 0.62);
  const showPhoto = content === 'headshot' && Boolean(imageUrl) && !failed;
  const x0 = cx - photo / 2;
  const y0 = cy - photo / 2;
  const hairline = photo / TILE_PHOTO_PX;
  const style = pointerEvents === 'none' ? { pointerEvents: 'none' as const } : undefined;
  return (
    <g data-slot="lineup-tile" style={style}>
      <rect
        x={cx - g.width / 2}
        y={cy + g.top}
        width={g.width}
        height={g.height}
        rx={g.radius}
        fill="#1f1f1f"
        stroke="#ffffff"
        strokeOpacity={0.05}
        strokeWidth={hairline}
      />
      <defs>
        <clipPath id={clipId}>
          <rect x={x0} y={y0} width={photo} height={photo} rx={g.photoRadius} />
        </clipPath>
      </defs>
      <rect
        x={x0}
        y={y0}
        width={photo}
        height={photo}
        rx={g.photoRadius}
        fill={showPhoto ? '#ffffff' : color}
      />
      {showPhoto ? (
        <image
          href={imageUrl}
          x={x0}
          y={y0}
          width={photo}
          height={photo}
          clipPath={`url(#${clipId})`}
          preserveAspectRatio="xMidYMid slice"
          onError={() => setFailed(true)}
          style={style}
        />
      ) : (
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fill={numberColor}
          fontSize={number !== undefined ? photo * 0.5 : photo * 0.4}
          fontWeight="bold"
          style={{ pointerEvents: 'none' }}
        >
          {number !== undefined ? number : monogram(name)}
        </text>
      )}
      <rect
        x={x0 + g.border / 2}
        y={y0 + g.border / 2}
        width={photo - g.border}
        height={photo - g.border}
        rx={Math.max(0, g.photoRadius - g.border / 2)}
        fill="none"
        stroke="#ffffff"
        strokeWidth={g.border}
      />
      <text
        x={cx}
        y={cy + g.nameY}
        textAnchor="middle"
        dominantBaseline="central"
        fill={labelColor}
        fontSize={font}
        fontWeight="400"
        style={{ pointerEvents: 'none', letterSpacing: '-0.03em' }}
      >
        {text}
      </text>
    </g>
  );
}

/**
 * Circle marker for player positions on a pitch
 */
export function PlayerMarker({
  position,
  size: sizeRaw = 2,
  color = 'var(--color-team-home)',
  strokeColor = 'white',
  number,
  name,
  className,
  onClick,
  selected = false,
  opacity = 1,
  variant = 'confirmed',
  markerStyle = 'disc',
  imageUrl,
  numberColor,
}: PlayerMarkerProps) {
  const effectiveOpacity = variant === 'predicted' ? opacity * 0.6 : opacity;
  const strokeDashArray = variant === 'predicted' ? '0.6 0.4' : undefined;
  // Guard against sparse/partial position or size data producing NaN/undefined
  // SVG attributes (e.g. `<circle> attribute r: Expected length`).
  const cx = finite(position.x);
  const cy = finite(position.y);
  const size = finitePositive(sizeRaw, 2);

  if (markerStyle === 'tile') {
    return (
      <g
        className={cn('cursor-pointer transition-transform', className)}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        aria-label={name}
        data-variant={variant}
        style={{ opacity: effectiveOpacity }}
      >
        <PlayerTile
          cx={cx}
          cy={cy}
          photo={size * 2}
          name={name ?? ''}
          imageUrl={imageUrl}
          content={imageUrl ? 'headshot' : 'number'}
          number={number}
          color={color}
          numberColor={numberColor}
        />
      </g>
    );
  }

  return (
    <g
      className={cn('cursor-pointer transition-transform', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={name}
      data-variant={variant}
      style={{ opacity: effectiveOpacity }}
    >
      {/* Selection ring */}
      {selected && (
        <circle
          cx={cx}
          cy={cy}
          r={size + 1}
          fill="none"
          stroke={strokeColor}
          strokeWidth="0.3"
          opacity="0.5"
        />
      )}

      {/* Main marker */}
      <circle
        cx={cx}
        cy={cy}
        r={size}
        fill={color}
        stroke={strokeColor}
        strokeWidth="0.3"
        strokeDasharray={strokeDashArray}
      />

      {/* Player number */}
      {number !== undefined && (
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          fill={strokeColor}
          fontSize={size * 0.9}
          fontWeight="bold"
          style={{ pointerEvents: 'none' }}
        >
          {number}
        </text>
      )}
    </g>
  );
}
