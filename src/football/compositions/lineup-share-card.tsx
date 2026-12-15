import type { CSSProperties } from 'react';
import { BtlMark } from '#/football/lib/btl-logo';
import { BLOCK_FONT_STACK } from '#/football/lib/font';
import { finite } from '#/football/lib/finite';
import { surname } from '#/football/lib/player-name';
import type { LineupCardFocalPoint } from '#/football/compositions/lineup-card';
import type { LineupSlotPlayer } from '#/football/compositions/lineup-pitch';

/** The five share-card aspect ratios the lineup builder offers. */
export type LineupShareRatio = '2:3' | '3:2' | '1:1' | '9:16' | '16:9';

export const LINEUP_SHARE_RATIOS: readonly LineupShareRatio[] = [
  '2:3',
  '3:2',
  '1:1',
  '9:16',
  '16:9',
];

/** Export size in pixels for each ratio. */
export const LINEUP_SHARE_CARD_SIZE: Record<LineupShareRatio, { width: number; height: number }> = {
  '2:3': { width: 1080, height: 1620 },
  '3:2': { width: 1620, height: 1080 },
  '1:1': { width: 1200, height: 1200 },
  '9:16': { width: 1080, height: 1920 },
  '16:9': { width: 1920, height: 1080 },
};

/** Gab's ratio menu (Figma 3413:26698) names each ratio. */
export const LINEUP_SHARE_RATIO_LABELS: Record<LineupShareRatio, string> = {
  '2:3': 'Portrait',
  '3:2': 'Landscape',
  '1:1': 'Square',
  '9:16': 'Story',
  '16:9': 'Widescreen',
};

/**
 * Geometry of one ratio, in px at its export size. The Figma frame
 * (3478:10945) is 1000x1200 and every number below is that frame's, scaled by
 * `k` (the short side over 1000) so type keeps its proportion on every ratio.
 */
export function lineupShareLayout(ratio: LineupShareRatio, playerCount = 11) {
  const { width, height } = LINEUP_SHARE_CARD_SIZE[ratio];
  const k = Math.min(width, height) / 1000;
  const landscape = width > height;
  const margin = 24 * k;
  const logoWidth = 220 * k;
  const titleSize = 121.662 * k * (landscape ? 0.8 : 1);
  // The XI column sits right, centred vertically, 24 gap between 44px names.
  const rows = Math.max(1, playerCount);
  const rowGap = 24 * k;
  const nameSize = 44 * k;
  const natural = rows * nameSize + (rows - 1) * rowGap;
  // It must fit between the club name (top right) and the title band. The
  // logo sits top left, beside the column, so it does not constrain it.
  const top = margin * 4;
  const bottom = titleSize * 1.5 + margin;
  const room = Math.max(1, height - top - bottom);
  const fit = Math.min(1, room / natural);
  return {
    width,
    height,
    k,
    landscape,
    margin,
    logoWidth,
    titleSize,
    nameSize: nameSize * fit,
    numberSize: 20 * k * fit,
    rowGap: rowGap * fit,
    clubSize: 16 * k * 1.5,
    edgeSize: 16 * k,
  };
}

export interface LineupShareCardProps {
  ratio?: LineupShareRatio;
  /** Large title at the bottom. */
  title: string;
  /** Club name, top right, in normal case. */
  clubName?: string;
  /** Vertical edge text. Both must be known for either to show. */
  competition?: string;
  season?: string;
  players: LineupSlotPlayer[];
  /** Colour of the small squad numbers. Defaults to white. */
  numberColor?: string;
  heroImageUrl?: string;
  heroFocalPoint?: LineupCardFocalPoint;
  className?: string;
}

const SEMIBOLD = 600;

/**
 * The lineup share card (Figma 3478:10945): a full-bleed photo, the BTL mark
 * top left, the club name top right, the XI right-aligned with small numbers
 * and a "C" after the captain, competition and season set vertically on the
 * left edge only when both are known, and the title large at the bottom. No
 * formation footer.
 *
 * Laid out in px at the ratio's export size ({@link LINEUP_SHARE_CARD_SIZE}),
 * so the host captures it at exactly that size. A card with no photo falls
 * back to the card ground.
 */
export function LineupShareCard({
  ratio = '2:3',
  title,
  clubName,
  competition,
  season,
  players,
  numberColor = 'white',
  heroImageUrl,
  heroFocalPoint,
  className,
}: LineupShareCardProps) {
  const L = lineupShareLayout(ratio, players.length);
  const x = Math.min(1, Math.max(0, finite(heroFocalPoint?.x ?? 0.5))) * 100;
  const y = Math.min(1, Math.max(0, finite(heroFocalPoint?.y ?? 0.5))) * 100;
  const base: CSSProperties = { fontWeight: SEMIBOLD, color: 'white', whiteSpace: 'nowrap' };
  const showEdge = Boolean(competition && season);
  return (
    <div
      data-slot="lineup-share-card"
      data-ratio={ratio}
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: L.width,
        height: L.height,
        background: '#151515',
        fontFamily: BLOCK_FONT_STACK,
      }}
    >
      {heroImageUrl && (
        <img
          src={heroImageUrl}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: `${x}% ${y}%`,
          }}
        />
      )}

      <BtlMark
        className="block"
        style={{
          position: 'absolute',
          left: L.margin,
          top: L.margin,
          width: L.logoWidth,
          height: L.logoWidth * (28.02 / 29.09),
        }}
      />

      {clubName && (
        <div
          data-slot="share-club"
          style={{
            ...base,
            position: 'absolute',
            right: L.margin,
            top: L.margin * 1.25,
            fontSize: L.clubSize,
            letterSpacing: '-0.04em',
          }}
        >
          {clubName}
        </div>
      )}

      {showEdge && (
        <>
          <div
            data-slot="share-competition"
            style={{
              ...base,
              position: 'absolute',
              left: L.margin * 1.25,
              top: '50%',
              fontSize: L.edgeSize,
              letterSpacing: '-0.03em',
              transform: 'translate(-50%, -50%) rotate(-90deg)',
              transformOrigin: 'center',
            }}
          >
            {competition}
          </div>
          <div
            data-slot="share-season"
            style={{
              ...base,
              position: 'absolute',
              left: L.margin * 1.25,
              bottom: L.margin * 3.2,
              fontSize: L.edgeSize,
              letterSpacing: '-0.03em',
              transform: 'translate(-50%, 0) rotate(-90deg)',
              transformOrigin: 'center',
            }}
          >
            {season}
          </div>
        </>
      )}

      <ol
        data-slot="share-xi"
        style={{
          position: 'absolute',
          right: L.margin,
          top: '50%',
          transform: 'translateY(-50%)',
          margin: 0,
          padding: 0,
          listStyle: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: L.rowGap,
        }}
      >
        {players.map((p) => (
          <li
            key={p.id}
            data-slot="share-player"
            style={{
              ...base,
              display: 'flex',
              alignItems: 'baseline',
              gap: 8 * L.k,
              fontSize: L.nameSize,
              letterSpacing: '-0.04em',
              lineHeight: 1,
            }}
          >
            {p.shirtNumber !== undefined && (
              <span
                data-slot="share-number"
                style={{ fontSize: L.numberSize, color: numberColor, letterSpacing: '-0.03em' }}
              >
                {p.shirtNumber}
              </span>
            )}
            <span>{surname(p.name)}</span>
            {p.isCaptain && (
              <span
                data-slot="share-captain"
                aria-label="Captain"
                style={{ fontSize: L.numberSize * 1.2, opacity: 0.85 }}
              >
                C
              </span>
            )}
          </li>
        ))}
      </ol>

      <div
        data-slot="share-title"
        style={{
          ...base,
          position: 'absolute',
          left: L.landscape ? L.margin * 2.5 : L.width * 0.247,
          bottom: L.margin,
          maxWidth: L.landscape ? L.width * 0.55 : L.width - L.margin * 2,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          fontSize: L.titleSize,
          letterSpacing: '-0.08em',
          lineHeight: 1,
        }}
      >
        {title}
      </div>
    </div>
  );
}
