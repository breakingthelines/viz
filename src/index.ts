// Football - Primitives
export {
  Pitch,
  PlayerMarker,
  PlayerTile,
  Arrow,
  toScreen,
  fromScreen,
  TURF_CARD_COLOR,
  TURF_PITCH_COLOR,
  TURF_LINE_COLOR,
  EIGHTEEN_ZONES,
  zoneAt,
} from './football/primitives/index';
export type {
  PitchProps,
  PitchVariant,
  PitchOrientation,
  PitchTheme,
  PitchZone,
  PlayerMarkerProps,
  PlayerTileProps,
  ArrowProps,
} from './football/primitives/index';

// Football - Compositions
export {
  ShotMap,
  FormationBoard,
  PlayerRatingBoard,
  LineupPitch,
  lineupRingInks,
  LineupShareCard,
  LINEUP_SHARE_CARD_SIZE,
  LINEUP_SHARE_RATIOS,
  LINEUP_SHARE_RATIO_LABELS,
  LINEUP_SHARE_LINE_HEIGHT,
  LINEUP_SHARE_PLACEHOLDER_URL,
  lineupShareLayout,
  shareNumberColor,
  lineupShareTextRegions,
  measureHeroTone,
  lineupShareScrim,
} from './football/compositions/index';
export type {
  ShotMapProps,
  FormationBoardProps,
  PlayerRatingBoardProps,
  PlayerRatingBoardEntry,
  PlayerGrade,
  LineupPitchProps,
  LineupSlot,
  LineupSlotPlayer,
  LineupMarkerContent,
  LineupPitchState,
  LineupPitchOverlay,
  LineupShareCardProps,
  LineupShareRatio,
  LineupHeroTone,
  LineupShareScrim,
} from './football/compositions/index';

// Football - Data (formation templates for the lineup builder)
export {
  getFormationTemplate,
  FORMATION_OPTIONS,
  IN_POSSESSION_FORMATION_OPTIONS,
  DEFAULT_FORMATION,
} from './football/data/formations';
export type { FormationSlotTemplate } from './football/data/formations';

// Football - Data (runs and role menus for the lineup builder)
export {
  LINEUP_ROLE_GROUPS,
  lineupRoleGroup,
  lineupRunDirection,
  lineupRunVectors,
} from './football/data/lineup-runs';
export type {
  LineupRoleGroup,
  LineupRunOption,
  LineupRunDirection,
} from './football/data/lineup-runs';

// Football - Types
export type {
  // Wire contract (btl.game.v1.types.football)
  FootballActionPayload,
  ShotEventData,
  PassEventData,
  TackleEventData,
  CarryEventData,
  InterceptionEventData,
  FreezeFramePlayer,
  // Display types viz owns
  MatchAction,
  PitchCoordinates,
  Team,
  Player,
  Formation,
  FormationPosition,
  DataProvider,
} from './football/types/index';

export {
  FootballActionType,
  ShotOutcome,
  PassHeight,
  PassOutcome,
  TackleOutcome,
  DuelType,
  InterceptionOutcome,
  BodyPart,
} from './football/types/index';

export { isShot, isPass, isTackle, isCarry, isInterception } from './football/types/index';

export {
  actionTypeName,
  shotOutcomeName,
  passHeightName,
  passOutcomeName,
  tackleOutcomeName,
  duelTypeName,
  interceptionOutcomeName,
  bodyPartName,
} from './football/types/index';

// Shared components
export { DataAttribution } from './components/index';
export type { DataAttributionProps } from './components/index';

// Utilities
export {
  fromStatsBomb,
  fromOpta,
  fromWyscout,
  toSvgCoords,
  toHalfPitchCoords,
  mirrorCoords,
  distance,
  angle,
  exportAsPng,
  exportAsSvg,
  exportAsBlob,
  copyToClipboard,
} from './utils/index';
export type { ExportOptions } from './utils/index';

// Lib
export { cn } from './lib/utils';
