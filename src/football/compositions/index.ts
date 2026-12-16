export { ShotMap } from './shot-map';
export type { ShotMapProps, ShotMapVariant } from './shot-map';

export { FormationBoard } from './formation-board';
export type { FormationBoardProps } from './formation-board';

export { PlayerRatingBoard } from './player-rating-board';
export type {
  PlayerGrade,
  PlayerRatingBoardEntry,
  PlayerRatingBoardProps,
} from './player-rating-board';

export { LineupPitch, lineupRingInks } from './lineup-pitch';
export type {
  LineupPitchProps,
  LineupSlot,
  LineupSlotPlayer,
  LineupMarkerContent,
  LineupPitchState,
  LineupPitchOverlay,
} from './lineup-pitch';

export { LineupCard, LINEUP_CARD_FRAME_SIZE, useLineupFrame } from './lineup-card';
export type { LineupCardProps, LineupCardFrame, LineupCardFocalPoint } from './lineup-card';

export { LineupList } from './lineup-list';
export type { LineupListProps } from './lineup-list';

export {
  LineupShareCard,
  LINEUP_SHARE_CARD_SIZE,
  LINEUP_SHARE_RATIOS,
  LINEUP_SHARE_RATIO_LABELS,
  LINEUP_SHARE_LINE_HEIGHT,
  LINEUP_SHARE_PLACEHOLDER_URL,
  lineupShareLayout,
  shareNumberColor,
  lineupShareTextRegions,
} from './lineup-share-card';
export {
  measureHeroTone,
  heroToneFromPixels,
  lineupShareScrim,
  scrimTint,
  relativeLuminance,
  contrastRatio,
  HERO_TONE_COLS,
  HERO_TONE_ROWS,
  SHARE_SCRIM_OVERALL,
  SHARE_SCRIM_MAX,
  SHARE_SCRIM_BUSY,
} from './lineup-share-scrim';
export type {
  LineupHeroTone,
  LineupShareScrim,
  LineupShareScrimRegion,
  ShareRect,
} from './lineup-share-scrim';
export type { LineupShareCardProps, LineupShareRatio } from './lineup-share-card';
export { LineupCardPitch } from './lineup-card-pitch';
export type { LineupCardPitchProps, LineupCardPitchView } from './lineup-card-pitch';

// `cardPitchSlots` was removed in 0.14.0. It reversed a lineup's DEPTH axis to
// get the card's keeper-at-the-top viewpoint, which is a mirror rather than a
// rotation and published every card with its left and right flanks swapped.
// The viewpoint is now `LineupPitch`'s `orientation="portrait-down"`, and
// callers pass ordinary lineup coordinates — see `Pitch`'s `toScreen`.
export {
  LineupCardCarousel,
  LineupCardView,
  LEADING_SLIDE_ID,
  LINEUP_CARD_VARIANTS,
  LINEUP_CARD_VIEW_HEIGHT,
  lineupShareVariant,
  lineupCardVariantSize,
  LINEUP_CARD_VIEW_SCALE_VAR,
} from './lineup-card-carousel';
export type {
  LineupCardBody,
  LineupCardCarouselProps,
  LineupCardLeadingSlide,
  LineupCardSlide,
  LineupCardVariant,
  LineupCardViewData,
} from './lineup-card-carousel';
