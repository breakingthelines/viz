/**
 * Runs and roles a lineup author can give a player (Gab's "LB / RB Full Back"
 * menu, Figma 3414:27382 node 3444:9550).
 *
 * A run is stored on the slot as its `id` only. Its direction is not stored:
 * it is resolved here from the run and the side of the pitch the player stands
 * on, so a left back's Overlap points up the left touchline and a right back's
 * up the right one, in every orientation and in both shapes (on and off the
 * ball) without the author drawing anything.
 *
 * Only the full back list is Gab's. The other groups are a short
 * football-correct list chosen for the build and are marked `fromFigma: false`
 * so the owner can review them.
 */

/** Where a run goes, relative to the player and the team's attacking direction. */
export type LineupRunDirection =
  /** Towards the opposition goal. */
  | 'forward'
  /** Towards the team's own goal. */
  | 'back'
  /** Towards the touchline on the player's side. */
  | 'out'
  /** Towards the middle of the pitch. */
  | 'in'
  | 'forward-out'
  | 'forward-in'
  /** Sideways to both touchlines (a central player drifting either way). */
  | 'wide';

export interface LineupRunOption {
  id: string;
  label: string;
  direction: LineupRunDirection;
}

export interface LineupRoleGroup {
  id: string;
  /** Roles (slot role strings) this menu serves. */
  roles: readonly string[];
  /** The menu header's first part, e.g. "LB / RB". */
  label: string;
  /** The menu header's second part, e.g. "Full Back". */
  name: string;
  runs: readonly LineupRunOption[];
  /** True only where Gab drew the list (Figma 3444:9550). */
  fromFigma: boolean;
}

const FULL_BACK_RUNS: readonly LineupRunOption[] = [
  { id: 'overlap', label: 'Overlap', direction: 'forward' },
  { id: 'underlap', label: 'Underlap', direction: 'forward-in' },
  { id: 'hold-width', label: 'Hold Width', direction: 'out' },
  { id: 'invert', label: 'Invert', direction: 'in' },
];

const WIDE_RUNS: readonly LineupRunOption[] = [
  { id: 'hold-width', label: 'Hold Width', direction: 'out' },
  { id: 'run-in-behind', label: 'Run in Behind', direction: 'forward' },
  { id: 'cut-inside', label: 'Cut Inside', direction: 'forward-in' },
  { id: 'tuck-in', label: 'Tuck In', direction: 'in' },
];

export const LINEUP_ROLE_GROUPS: readonly LineupRoleGroup[] = [
  {
    id: 'goalkeeper',
    roles: ['GK'],
    label: 'GK',
    name: 'Goalkeeper',
    runs: [
      { id: 'sweep', label: 'Sweep', direction: 'forward' },
      { id: 'split-wide', label: 'Split Wide', direction: 'wide' },
    ],
    fromFigma: false,
  },
  {
    id: 'centre-back',
    roles: ['CB', 'LCB', 'RCB'],
    label: 'CB',
    name: 'Centre Back',
    runs: [
      { id: 'step-up', label: 'Step Up', direction: 'forward' },
      { id: 'step-in', label: 'Step into Midfield', direction: 'forward-in' },
      { id: 'split-wide', label: 'Split Wide', direction: 'out' },
      { id: 'cover', label: 'Cover', direction: 'back' },
    ],
    fromFigma: false,
  },
  {
    id: 'full-back',
    roles: ['LB', 'RB'],
    label: 'LB / RB',
    name: 'Full Back',
    runs: FULL_BACK_RUNS,
    fromFigma: true,
  },
  {
    id: 'wing-back',
    roles: ['LWB', 'RWB'],
    label: 'LWB / RWB',
    name: 'Wing Back',
    runs: FULL_BACK_RUNS,
    fromFigma: false,
  },
  {
    id: 'holding-midfielder',
    roles: ['CDM', 'DM', 'LDM', 'RDM'],
    label: 'CDM',
    name: 'Holding Midfielder',
    runs: [
      { id: 'drop-in', label: 'Drop In', direction: 'back' },
      { id: 'step-up', label: 'Step Up', direction: 'forward' },
      { id: 'shift-across', label: 'Shift Across', direction: 'wide' },
    ],
    fromFigma: false,
  },
  {
    id: 'central-midfielder',
    roles: ['CM', 'LCM', 'RCM'],
    label: 'CM',
    name: 'Central Midfielder',
    runs: [
      { id: 'box-to-box', label: 'Box to Box', direction: 'forward' },
      { id: 'half-space', label: 'Half-Space Run', direction: 'forward-out' },
      { id: 'drop-deep', label: 'Drop Deep', direction: 'back' },
      { id: 'tuck-in', label: 'Tuck In', direction: 'in' },
    ],
    fromFigma: false,
  },
  {
    id: 'attacking-midfielder',
    roles: ['CAM', 'AM', 'LAM', 'RAM'],
    label: 'CAM',
    name: 'Attacking Midfielder',
    runs: [
      { id: 'shadow-striker', label: 'Shadow Striker', direction: 'forward' },
      { id: 'roam', label: 'Roam', direction: 'wide' },
      { id: 'drop-deep', label: 'Drop Deep', direction: 'back' },
    ],
    fromFigma: false,
  },
  {
    id: 'wide-midfielder',
    roles: ['LM', 'RM'],
    label: 'LM / RM',
    name: 'Wide Midfielder',
    runs: WIDE_RUNS,
    fromFigma: false,
  },
  {
    id: 'winger',
    roles: ['LW', 'RW'],
    label: 'LW / RW',
    name: 'Winger',
    runs: WIDE_RUNS,
    fromFigma: false,
  },
  {
    id: 'striker',
    roles: ['ST', 'CF', 'LS', 'RS'],
    label: 'ST',
    name: 'Striker',
    runs: [
      { id: 'run-in-behind', label: 'Run in Behind', direction: 'forward' },
      { id: 'drop-deep', label: 'Drop Deep', direction: 'back' },
      { id: 'channel-run', label: 'Channel Run', direction: 'forward-out' },
      { id: 'drift-wide', label: 'Drift Wide', direction: 'wide' },
    ],
    fromFigma: false,
  },
];

/** The role menu for a slot role, or `undefined` for a role with none. */
export function lineupRoleGroup(role: string | undefined): LineupRoleGroup | undefined {
  if (!role) return undefined;
  const key = role.trim().toUpperCase();
  return LINEUP_ROLE_GROUPS.find((g) => g.roles.includes(key));
}

/**
 * A run's direction. Looked up in the slot's own role menu first, so a run id
 * shared by two menus resolves the way that role's menu means it (a centre
 * back's Split Wide is `out`, a keeper's is `wide`); then in any menu, so a run
 * still draws after a formation change moves the player to another role.
 */
export function lineupRunDirection(
  runId: string | undefined,
  role?: string
): LineupRunDirection | undefined {
  if (!runId) return undefined;
  const own = lineupRoleGroup(role)?.runs.find((r) => r.id === runId);
  if (own) return own.direction;
  for (const group of LINEUP_ROLE_GROUPS) {
    const run = group.runs.find((r) => r.id === runId);
    if (run) return run.direction;
  }
  return undefined;
}

/** Within this many units of the centre line a player counts as central. */
const CENTRAL_BAND = 8;

/**
 * Unit vectors for a run, in lineup coordinates (`x` 0 to 100 towards the
 * opposition goal, `y` 0 to 100 from the left touchline to the right). A run
 * that has two sides for a central player (Roam, Drift Wide) returns two.
 * A central player has no "in", so `in` returns none there.
 */
export function lineupRunVectors(
  direction: LineupRunDirection,
  slotY: number
): { dx: number; dy: number }[] {
  const side = slotY < 50 - CENTRAL_BAND ? -1 : slotY > 50 + CENTRAL_BAND ? 1 : 0;
  const d = Math.SQRT1_2;
  switch (direction) {
    case 'forward':
      return [{ dx: 1, dy: 0 }];
    case 'back':
      return [{ dx: -1, dy: 0 }];
    case 'out':
      return side === 0
        ? [
            { dx: 0, dy: -1 },
            { dx: 0, dy: 1 },
          ]
        : [{ dx: 0, dy: side }];
    case 'in':
      return side === 0 ? [] : [{ dx: 0, dy: -side }];
    case 'forward-out':
      return side === 0
        ? [
            { dx: d, dy: -d },
            { dx: d, dy: d },
          ]
        : [{ dx: d, dy: d * side }];
    case 'forward-in':
      return side === 0 ? [{ dx: 1, dy: 0 }] : [{ dx: d, dy: -d * side }];
    case 'wide':
      return [
        { dx: 0, dy: -1 },
        { dx: 0, dy: 1 },
      ];
  }
}
