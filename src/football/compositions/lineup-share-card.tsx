import type { CSSProperties } from 'react';
import { BtlMark } from '#/football/lib/btl-logo';
import { BLOCK_FONT_STACK } from '#/football/lib/font';
import { finite } from '#/football/lib/finite';
import { surname } from '#/football/lib/player-name';
import type { LineupCardFocalPoint } from '#/football/compositions/lineup-card';
import type { LineupSlotPlayer } from '#/football/compositions/lineup-pitch';
import {
  lineupShareScrim,
  withAlpha,
  type LineupHeroTone,
  type LineupShareScrim,
  type ShareRect,
} from '#/football/compositions/lineup-share-scrim';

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
  '2:3': 'Tall',
  '3:2': 'Wide',
  '1:1': 'Square',
  '9:16': 'Vertical',
  '16:9': 'Widescreen',
};

/** Average glyph width of the semibold title at -0.08em tracking, in em. */
const TITLE_EM_PER_CHAR = 0.5;
/** Average glyph width of a semibold surname at -0.04em tracking, in em. */
const NAME_EM_PER_CHAR = 0.56;

/**
 * Line height of the title and the names, in em. At 1 the line box is the
 * font size, and with `overflow: hidden` on the title that cut every
 * descender (the "g" of "Eng" lost its tail). 1.2 holds Inter's whole
 * ascent and descent inside the line box.
 */
export const LINEUP_SHARE_LINE_HEIGHT = 1.2;

/** Smallest the title is allowed to get, as a share of its full size. */
const TITLE_MIN_SCALE = 0.4;

/**
 * The title's size and line count. A title that fits on one line at full size
 * keeps it. A longer one wraps to two lines at word breaks, shrinking only as
 * far as it must for its longest word to fit the box, and below the floor it
 * takes a third line rather than shrink further. It is never cut short.
 */
function fitTitle(title: string, maxWidth: number, size: number): { size: number; lines: number } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { size, lines: 1 };
  const em = (text: string) => text.length * TITLE_EM_PER_CHAR;
  const whole = em(title.trim());
  if (whole * size <= maxWidth) return { size, lines: 1 };
  const longest = Math.max(...words.map(em));
  const floor = size * TITLE_MIN_SCALE;
  // A single word too long for the box: one line, as large as fits.
  if (words.length === 1) return { size: Math.max(floor, maxWidth / longest), lines: 1 };
  for (const lines of [2, 3]) {
    // Wrapping wastes up to a word's width on each line, so allow for it.
    const fitted = Math.min(size, maxWidth / longest, (maxWidth * lines) / (whole + longest));
    if (fitted >= floor || lines === 3) return { size: Math.max(fitted, floor), lines };
  }
  return { size: floor, lines: 3 };
}

/**
 * Geometry of one ratio, in px at its export size. The Figma frame
 * (3478:10945) is 1000x1200 and every number below is that frame's, scaled by
 * `k` (the short side over 1000) so type keeps its proportion on every ratio.
 */
export function lineupShareLayout(
  ratio: LineupShareRatio,
  playerCount = 11,
  title = '',
  surnames: readonly string[] = []
) {
  const { width, height } = LINEUP_SHARE_CARD_SIZE[ratio];
  const k = Math.min(width, height) / 1000;
  const landscape = width > height;
  const margin = 24 * k;
  const logoWidth = 220 * k;
  const baseTitleSize = 121.662 * k * (landscape ? 0.8 : 1);
  // The title box runs from its left edge to the right margin. A long title
  // wraps at word breaks and shrinks only as far as it must (see fitTitle).
  const titleLeft = landscape ? margin * 2.5 : width * 0.247;
  const titleMaxWidth = landscape ? width * 0.55 : width - titleLeft - margin;
  const { size: titleSize, lines: titleLines } = fitTitle(title, titleMaxWidth, baseTitleSize);
  // The XI column sits right, centred vertically, 24 gap between 44px names.
  const rows = Math.max(1, playerCount);
  const rowGap = 24 * k;
  const nameSize = 44 * k;
  const lineBox = nameSize * LINEUP_SHARE_LINE_HEIGHT;
  const natural = rows * lineBox + (rows - 1) * rowGap;
  // It must fit between the club name (top right) and the title band. The
  // logo sits top left, beside the column, so it does not constrain it.
  const top = margin * 4;
  const titleBand = titleLines * titleSize * LINEUP_SHARE_LINE_HEIGHT;
  const bottom = titleBand + margin * 2;
  const room = Math.max(1, height - top - bottom);
  // The column also keeps to the right half, so a long surname never runs
  // off the card's right edge or into the title's side of it.
  const nameMaxWidth = width * (landscape ? 0.4 : 0.55) - margin;
  const longest = Math.max(1, ...surnames.map((n) => n.length * NAME_EM_PER_CHAR));
  const fit = Math.min(1, room / natural, nameMaxWidth / (longest * nameSize));
  // Centred on the card, as in the Figma frame, unless a tall title band
  // would reach it: then it sits just above the band.
  const column = natural * fit;
  const xiCentre = Math.max(top + column / 2, Math.min(height / 2, height - bottom - column / 2));
  // How wide the XI and the title are drawn, estimated the same way, so the
  // scrim can be weighted to where the type actually sits.
  const xiWidth = longest * nameSize * fit + 28 * k * fit * 2.4;
  const titleWidth = Math.min(
    titleMaxWidth,
    (title.trim().length * TITLE_EM_PER_CHAR * titleSize) / Math.max(1, titleLines)
  );
  return {
    width,
    height,
    k,
    landscape,
    margin,
    logoWidth,
    titleSize,
    titleLines,
    titleLeft,
    titleMaxWidth,
    nameSize: nameSize * fit,
    nameMaxWidth,
    xiCentre,
    xiWidth,
    xiHeight: column,
    titleWidth,
    titleBand,
    // Owner: the numbers were too small to read in the preview. 28 on a 44
    // name is still clearly the smaller type.
    numberSize: 28 * k * fit,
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
  /**
   * The artwork a card with no photo shows: the same page doodle BTL's
   * magazine issues use when an issue has no cover photo (design-system
   * `FaceDOM`'s cover), over the same page tone and scrim. A host-served
   * path, as it is for the magazine; defaults to {@link LINEUP_SHARE_PLACEHOLDER_URL}.
   */
  placeholderImageUrl?: string;
  /**
   * The photo's measured tone (`measureHeroTone`, stored with the card when
   * the photo is set). It sets the legibility scrim's strength per text region
   * and its colour. Without it, a photo gets the scrim a white photo needs.
   */
  heroTone?: LineupHeroTone;
  /** The kit colour, which tints the scrim when the photo has no colour of its own. */
  kitColor?: string;
  className?: string;
}

/**
 * The text regions of a laid-out card, for the scrim: the XI column, the
 * title band and the club name's corner.
 */
export function lineupShareTextRegions(L: ReturnType<typeof lineupShareLayout>): {
  names: ShareRect;
  title: ShareRect;
  top: ShareRect;
} {
  const pad = 8 * L.k;
  return {
    names: {
      x0: L.width - L.margin - L.xiWidth - pad,
      y0: L.xiCentre - L.xiHeight / 2 - pad,
      x1: L.width - L.margin + pad,
      y1: L.xiCentre + L.xiHeight / 2 + pad,
    },
    title: {
      x0: L.titleLeft - pad,
      y0: L.height - L.margin - L.titleBand - pad,
      x1: L.titleLeft + L.titleWidth + pad,
      y1: L.height - L.margin + pad,
    },
    top: { x0: L.width * 0.6, y0: 0, x1: L.width, y1: L.margin * 3 },
  };
}

/**
 * The squad numbers' colour on the card. The card is always dark (a photo
 * under the type, or the empty-issue artwork), so a kit number colour too dark
 * to read on it, such as England's navy on white shirts, falls back to white.
 */
export function shareNumberColor(color: string | undefined): string {
  const hex = /^#?([0-9a-f]{6})$/i.exec(color?.trim() ?? '')?.[1];
  if (!hex) return color ?? 'white';
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.18 ? 'white' : `#${hex}`;
}

/** Where BTL's hosts serve the magazine's page doodle (design-system `FaceDOM`). */
export const LINEUP_SHARE_PLACEHOLDER_URL = '/textures/mag-doodle.png';

const SEMIBOLD = 600;

/**
 * The lineup share card (Figma 3478:10945): a full-bleed photo, the BTL mark
 * top left, the club name top right, the XI right-aligned with small numbers
 * and a "C" after the captain, competition and season set vertically on the
 * left edge only when both are known, and the title large at the bottom. No
 * formation footer.
 *
 * Laid out in px at the ratio's export size ({@link LINEUP_SHARE_CARD_SIZE}),
 * so the host captures it at exactly that size. A card with no photo shows
 * the empty magazine issue's artwork (see `placeholderImageUrl`).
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
  placeholderImageUrl = LINEUP_SHARE_PLACEHOLDER_URL,
  heroTone,
  kitColor,
  className,
}: LineupShareCardProps) {
  const names = players.map((p) => surname(p.name));
  const L = lineupShareLayout(ratio, players.length, title, names);
  const scrim = heroImageUrl
    ? lineupShareScrim({
        tone: heroTone,
        width: L.width,
        height: L.height,
        focal: heroFocalPoint,
        regions: lineupShareTextRegions(L),
        kitColor,
      })
    : null;
  const x = Math.min(1, Math.max(0, finite(heroFocalPoint?.x ?? 0.5))) * 100;
  const y = Math.min(1, Math.max(0, finite(heroFocalPoint?.y ?? 0.5))) * 100;
  const base: CSSProperties = {
    fontWeight: SEMIBOLD,
    color: 'white',
    whiteSpace: 'nowrap',
  };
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
      {heroImageUrl ? (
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
      ) : null}
      {heroImageUrl && scrim ? (
        <ShareScrim scrim={scrim} L={L} photo={heroImageUrl} position={`${x}% ${y}%`} />
      ) : heroImageUrl ? null : (
        // The empty magazine issue (design-system FaceDOM's cover with no
        // photo): page tone with its soft top light, the doodle at half
        // strength, then the same 35% scrim the cover lays over its art.
        <div
          data-slot="share-placeholder"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(120% 80% at 50% -10%, rgba(60,60,66,0.45), #1f1f1f 72%), #1f1f1f',
          }}
        >
          <img
            src={placeholderImageUrl}
            alt=""
            draggable={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.5,
            }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)' }} />
        </div>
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
          top: L.xiCentre,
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
        {players.map((p, i) => (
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
              lineHeight: LINEUP_SHARE_LINE_HEIGHT,
            }}
          >
            {p.shirtNumber !== undefined && (
              <span
                data-slot="share-number"
                style={{
                  fontSize: L.numberSize,
                  color: shareNumberColor(numberColor),
                  letterSpacing: '-0.03em',
                }}
              >
                {p.shirtNumber}
              </span>
            )}
            <span>{names[i]}</span>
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
          left: L.titleLeft,
          bottom: L.margin,
          width: L.titleMaxWidth,
          // Wraps at word breaks, never inside a word, and is never cut: see
          // fitTitle for how the size and line count are chosen.
          whiteSpace: 'normal',
          overflowWrap: 'normal',
          wordBreak: 'normal',
          fontSize: L.titleSize,
          letterSpacing: '-0.08em',
          lineHeight: LINEUP_SHARE_LINE_HEIGHT,
        }}
      >
        {title}
      </div>
    </div>
  );
}

/**
 * The legibility filter over the photo, in the photo's own darkened colour:
 * a light darken everywhere, then gradients as strong as each text region
 * needs (the XI column from the right, the title band from the bottom, the
 * club name's corner from the top), and on a busy photo a soft blur behind
 * the XI. Plain CSS gradients and a CSS blur on a second copy of the photo,
 * so a capture of the card draws exactly what the screen does.
 */
function ShareScrim({
  scrim,
  L,
  photo,
  position,
}: {
  scrim: LineupShareScrim;
  L: ReturnType<typeof lineupShareLayout>;
  photo: string;
  position: string;
}) {
  const t = scrim.tint;
  const R = lineupShareTextRegions(L);
  const pct = (px: number, of: number) =>
    `${Math.max(0, Math.min(100, (px / of) * 100)).toFixed(2)}%`;
  // The XI from the right edge: solid across the column, fading out over
  // another fifth of the card.
  const namesSolid = L.width - R.names.x0;
  const namesFade = namesSolid + L.width * 0.2;
  // The title from the bottom edge.
  const titleSolid = L.height - R.title.y0;
  const titleFade = titleSolid + L.height * 0.12;
  const fill = { position: 'absolute', inset: 0, pointerEvents: 'none' } as const;
  return (
    <div
      data-slot="share-scrim"
      data-tint={t}
      data-names-alpha={scrim.names.alpha}
      data-title-alpha={scrim.title.alpha}
      aria-hidden="true"
      style={fill}
    >
      {scrim.namesBlur > 0 && (
        <img
          src={photo}
          alt=""
          draggable={false}
          data-slot="share-scrim-blur"
          style={{
            ...fill,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: position,
            filter: `blur(${scrim.namesBlur}px)`,
            // Only behind the XI, feathered at its inner edge.
            WebkitMaskImage: `linear-gradient(to left, #000 ${pct(namesSolid, L.width)}, transparent ${pct(namesSolid + L.width * 0.16, L.width)})`,
            maskImage: `linear-gradient(to left, #000 ${pct(namesSolid, L.width)}, transparent ${pct(namesSolid + L.width * 0.16, L.width)})`,
          }}
        />
      )}
      <div style={{ ...fill, background: withAlpha(t, scrim.overall) }} />
      {scrim.names.alpha > 0 && (
        <div
          style={{
            ...fill,
            background: `linear-gradient(to left, ${withAlpha(t, scrim.names.alpha)} 0%, ${withAlpha(t, scrim.names.alpha)} ${pct(namesSolid, L.width)}, ${withAlpha(t, 0)} ${pct(namesFade, L.width)})`,
          }}
        />
      )}
      {scrim.title.alpha > 0 && (
        <div
          style={{
            ...fill,
            background: `linear-gradient(to top, ${withAlpha(t, scrim.title.alpha)} 0%, ${withAlpha(t, scrim.title.alpha)} ${pct(titleSolid, L.height)}, ${withAlpha(t, 0)} ${pct(titleFade, L.height)})`,
          }}
        />
      )}
      {scrim.top.alpha > 0 && (
        <div
          style={{
            ...fill,
            background: `linear-gradient(to bottom, ${withAlpha(t, scrim.top.alpha)} 0%, ${withAlpha(t, 0)} ${pct(L.margin * 5, L.height)})`,
          }}
        />
      )}
    </div>
  );
}
