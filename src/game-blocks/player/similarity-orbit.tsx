import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  SimilarityOrbit,
  SimilarityOrbitCombined,
  SimilarityOrbitPair,
} from '../../stats/similarity-orbit';
import type { OrbitFaceSources } from '../../stats/similarity-orbit';
import {
  ORBIT_COMPACT,
  ORBIT_REGULAR,
  ORBIT_SINGLE,
  type OrbitData,
  type OrbitMember,
  type OrbitPlayer,
} from '../../stats/similarity-orbit-model';
import type { GameBlockComponentProps } from '../block-props';
import {
  BlockFrame,
  playerHeadshotUrl,
  resolveMediaSrc,
  useBlockLayout,
  useBlockSkin,
  useBodyFont,
  useMediaBase,
} from '../skin/index';
import type { GameBlockOrbitJson, PlayerSimilarityOrbitDataJson } from './data';
import { orbitSurname, playerComparePath, playerPagePath } from './orbit-links';
import { baseFrame } from './shared';

/**
 * Player › Orbit. One player's top five league position group as dots round
 * his headshot, closer meaning more alike, his three closest as faces ("who
 * is he like?"), with those three named beside it. With a comparison:
 *
 * - one pool (both strikers): one orbit, centred on the first-named player,
 *   the second his dot and face; a tap on that face or the name switch
 *   re-centres it on him (`SimilarityOrbitCombined`);
 * - two pools (a striker v an attacking midfielder): both players' orbits
 *   side by side, each captioned with its pool (`SimilarityOrbitPair`).
 *
 * Beside a pair: the verdict, then rows on one label column with no
 * headings: "Both" and each player's own archetypes, a quiet gap, then
 * "Similar" and "Different". No text on the orbit; the
 * places are in its accessible name and the detail strip, whose actions are
 * "Player page" and "Compare with". Interactive in an article and in
 * Regista; the first-named player's orbit, still, in a picker tile and in a
 * saved image.
 */

/**
 * Whether a model's scores are shown: only sim-3.x's % (sim3-scale-2, never
 * 100). Older models' blocks keep ranks only.
 */
export function showsSimilarityPct(modelVersion: string | undefined): boolean {
  return (modelVersion ?? '').startsWith('sim-3.');
}

/** The block's orbit as the shared component takes it. */
export function toOrbitData(o: GameBlockOrbitJson): OrbitData {
  const anchor = o.anchor ?? {};
  const withPct = showsSimilarityPct(o.modelVersion);
  return {
    anchor: {
      id: anchor.id ?? '',
      name: anchor.name ?? '',
      ...(anchor.shortName ? { shortName: anchor.shortName } : {}),
      url: anchor.url || playerPagePath({ id: anchor.id ?? '', name: anchor.name ?? '' }),
      imageUrl: anchor.imageUrl || undefined,
    },
    plural: o.poolPhrase || 'players',
    poolLabel: o.poolPhrase
      ? o.poolPhrase.charAt(0).toUpperCase() + o.poolPhrase.slice(1)
      : undefined,
    members: (o.members ?? [])
      .filter((m) => m.player?.id)
      .map((m) => ({
        id: m.player!.id!,
        name: m.player!.name ?? '',
        ...(m.player!.shortName ? { shortName: m.player!.shortName } : {}),
        club: m.team?.name || undefined,
        url: m.player!.url || playerPagePath({ id: m.player!.id!, name: m.player!.name ?? '' }),
        imageUrl: m.player!.imageUrl || undefined,
        rank: m.rank ?? 0,
        ...(m.outsidePool ? { outsidePool: true } : {}),
        ...(withPct ? { similarity: m.similarityPct ?? 0 } : {}),
      })),
  };
}

/** Faces: the block's headshot, then the mirrored headshot by id. */
function useFaceSources(): OrbitFaceSources {
  const base = useMediaBase();
  return useMemo(
    () => (p: OrbitPlayer) => {
      const out: string[] = [];
      const own = resolveMediaSrc(p.imageUrl, base);
      if (own) out.push(own);
      if (p.id.startsWith('btl_football_player_')) {
        const mirror = playerHeadshotUrl(base, p.id);
        if (!out.includes(mirror)) out.push(mirror);
      }
      return out;
    },
    [base]
  );
}

/* ── strip actions ──────────────────────────────────────────────────────── */

/**
 * The strip's actions: "Player page", then the comparison page with each
 * centre player the tapped one is not: a plain "Compare with Mbappé" for
 * one, else "Compare with [Mbappé ▾] Show". The select copies platform's
 * ProfileMenuSelect (13 px semibold, underline, caret); Show its bordered
 * button.
 */
function StripActions({
  player,
  anchors,
  centre,
}: {
  player: OrbitPlayer;
  anchors: readonly OrbitPlayer[];
  /** The player the orbit is centred on now: the dropdown's first choice. */
  centre?: string;
}) {
  const font = useBodyFont();
  const page = playerPagePath(player);
  const options = anchors
    .filter((a) => a.id !== player.id)
    .map((a) => ({
      id: a.id,
      href: playerComparePath(player, a),
      label: orbitSurname(a.name, a.shortName),
    }))
    .filter((o): o is { id: string; href: string; label: string } => !!o.href);
  const [pick, setPick] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.id === centre)
    )
  );
  const text: CSSProperties = { fontFamily: font, fontSize: 13, color: 'var(--btl-block-ink-1)' };
  const link: CSSProperties = { ...text, textDecoration: 'none' };
  const chosen = options[Math.min(pick, options.length - 1)];
  return (
    <>
      {page ? (
        <a href={page} style={link}>
          Player page
        </a>
      ) : null}
      {options.length === 1 ? (
        <a href={options[0]!.href} style={link}>
          Compare with {options[0]!.label}
        </a>
      ) : options.length > 1 && chosen ? (
        <span
          data-slot="orbit-block-compare"
          style={{
            ...text,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ color: 'var(--btl-block-ink-3)' }}>Compare with</span>
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <select
              aria-label="Compare with"
              value={pick}
              onChange={(e) => setPick(Number(e.target.value))}
              style={{
                appearance: 'none',
                WebkitAppearance: 'none',
                cursor: 'pointer',
                border: 0,
                borderBottom: '1px solid var(--btl-block-line-strong)',
                borderRadius: 0,
                padding: '0 15px 1px 0',
                background: 'transparent',
                fontFamily: font,
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--btl-block-ink-1)',
              }}
            >
              {options.map((o, i) => (
                <option key={o.href} value={i} style={{ background: 'var(--btl-block-surface)' }}>
                  {o.label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              width="8"
              height="5"
              viewBox="0 0 8 5"
              style={{
                position: 'absolute',
                right: 2,
                top: '50%',
                marginTop: -2,
                pointerEvents: 'none',
              }}
            >
              <path
                d="M1 1l3 3 3-3"
                fill="none"
                stroke="var(--btl-block-ink-3)"
                strokeWidth="1.3"
              />
            </svg>
          </span>
          <a
            href={chosen.href}
            style={{
              ...link,
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: 6,
              border: '1px solid var(--btl-block-line-strong)',
              background: 'var(--btl-block-track)',
              padding: '4px 10px',
              fontWeight: 600,
            }}
          >
            Show
          </a>
        </span>
      ) : null}
    </>
  );
}

/* ── text beside the orbit ─────────────────────────────────────────────── */

/**
 * The pair's verdict as the block shows it: "Very similar profiles",
 * "Similar profiles", "Different profiles", "Very different profiles", so it
 * never reads as the "Similar:" and "Different:" rows. Blocks stored before
 * game-service wrote the "profiles" form still say "Similar" or "Very
 * different"; they read the same way here.
 */
export function orbitVerdict(verdict: string | undefined): string {
  const v = (verdict ?? '').trim();
  if (!v) return '';
  return /profiles$/i.test(v) ? v : `${v} profiles`;
}

function Verdict({ text, href }: { text: string; href?: string }) {
  const skin = useBlockSkin();
  const { density } = useBlockLayout();
  return (
    <p
      data-slot="orbit-block-verdict"
      style={{
        margin: 0,
        fontFamily: skin.fontSans,
        fontWeight: 700,
        fontSize: density === 'article' ? 26 : 22,
        lineHeight: 1.1,
        letterSpacing: '-0.4px',
        color: 'var(--btl-block-ink-1)',
      }}
    >
      <CompareLink href={href}>{text}</CompareLink>
    </p>
  );
}

interface TextRow {
  label: string;
  values: string[];
}

/**
 * The pair's rows on one label column, no headings: the role rows ("Both",
 * each player), one quiet gap, then the area rows ("Similar", "Different").
 */
function PairRows({ roles, areas }: { roles: TextRow[]; areas: TextRow[] }) {
  const skin = useBlockSkin();
  const { look } = useBlockLayout();
  const value = look === 'editorial' ? skin.fontSerif : skin.fontSans;
  if (roles.length === 0 && areas.length === 0) return null;
  const row = (r: TextRow, gapBefore: boolean) => (
    <div key={r.label} style={{ display: 'contents' }}>
      <dt
        style={{
          fontFamily: skin.fontSans,
          fontSize: 13,
          color: 'var(--btl-block-ink-3)',
          marginTop: gapBefore ? 12 : 0,
        }}
      >
        {r.label}:
      </dt>
      <dd
        style={{
          margin: 0,
          marginTop: gapBefore ? 12 : 0,
          fontFamily: value,
          fontSize: 16,
          lineHeight: 1.3,
          color: 'var(--btl-block-ink-1)',
        }}
      >
        {r.values.join(', ')}
      </dd>
    </div>
  );
  return (
    <dl
      data-slot="orbit-block-rows"
      style={{
        margin: 0,
        display: 'grid',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
        columnGap: 12,
        rowGap: 5,
        alignItems: 'baseline',
      }}
    >
      {roles.map((r) => row(r, false))}
      {areas.map((r, i) => row(r, i === 0 && roles.length > 0))}
    </dl>
  );
}

/** The role rows: "Both" and each player's own archetypes, named without "Only". */
export function roleRows(data: PlayerSimilarityOrbitDataJson): TextRow[] {
  return (data.archetypeRows ?? [])
    .map((r) => ({ label: (r.label ?? '').replace(/^Only\s+/, ''), values: r.archetypes ?? [] }))
    .filter((r) => r.label && r.values.length > 0);
}

/** The area rows: "Similar" and "Different" metric families. */
export function areaRows(data: PlayerSimilarityOrbitDataJson): TextRow[] {
  return [
    { label: 'Similar', values: data.alikeFamilies ?? [] },
    { label: 'Different', values: data.differFamilies ?? [] },
  ].filter((r) => r.values.length > 0);
}

/**
 * The pair's headline: its sim-3 % ("75%"), as the Compare page's; else
 * the verdict. One figure, no caption.
 */
export function pairHeadline(data: PlayerSimilarityOrbitDataJson): string {
  if (showsSimilarityPct(data.modelVersion)) return `${data.similarityPct ?? 0}%`;
  return orbitVerdict(data.verdict);
}

/**
 * The pair's Compare page path (`/game/football/compare/<a>-vs-<b>/<slug>`),
 * from the two orbits' anchors; undefined for a single orbit or a non-player.
 */
export function pairComparePath(data: PlayerSimilarityOrbitDataJson): string | undefined {
  const [a, b] = (data.orbits ?? []).map((o) => o.anchor);
  if (!a?.id || !b?.id) return undefined;
  return playerComparePath(
    { id: a.id, name: a.name ?? '', url: a.url || undefined },
    { id: b.id, name: b.name ?? '', url: b.url || undefined }
  );
}

/** Wraps text in the Compare link: plain, same ink, underlined on hover only by the browser default of a link. */
function CompareLink({ href, children }: { href?: string; children: ReactNode }) {
  const { density } = useBlockLayout();
  // A picker tile is itself a button, and a saved image has no links.
  if (!href || density === 'tile') return <>{children}</>;
  return (
    <a
      href={href}
      data-slot="orbit-block-compare-link"
      style={{ color: 'inherit', textDecoration: 'none' }}
    >
      {children}
    </a>
  );
}

function PairPct({ text, href }: { text: string; href?: string }) {
  const skin = useBlockSkin();
  const { density } = useBlockLayout();
  return (
    <p
      data-slot="orbit-block-pct"
      style={{
        margin: 0,
        fontFamily: skin.fontSans,
        fontWeight: 700,
        fontSize: density === 'article' ? 56 : 48,
        lineHeight: 1,
        letterSpacing: '-1.5px',
        fontVariantNumeric: 'tabular-nums',
        color: 'var(--btl-block-ink-1)',
      }}
    >
      <CompareLink href={href}>{text}</CompareLink>
    </p>
  );
}

function PairText({ data }: { data: PlayerSimilarityOrbitDataJson }) {
  const headline = pairHeadline(data);
  const pct = showsSimilarityPct(data.modelVersion);
  const href = pairComparePath(data);
  const font = useBodyFont();
  const { density } = useBlockLayout();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {headline ? (
        pct ? (
          <PairPct text={headline} href={href} />
        ) : (
          <Verdict text={headline} href={href} />
        )
      ) : null}
      <PairRows roles={roleRows(data)} areas={areaRows(data)} />
      {href && density !== 'tile' ? (
        <a
          href={href}
          data-slot="orbit-block-compare-page"
          style={{
            fontFamily: font,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--btl-block-ink-1)',
            textDecoration: 'underline',
            alignSelf: 'flex-start',
          }}
        >
          Compare
        </a>
      ) : null}
    </div>
  );
}

/**
 * Below this a player has no close match. sim-3 (scale 2) scores a typical
 * player's best match near 79 and a spread of 60 to 95 is ordinary, so a best
 * under 50 sits well outside it: the player is unlike everyone in the pool.
 */
export const NO_CLOSE_MATCH_BELOW = 50;

/** True when the closest ranked player in the pool scores under the threshold. */
export function hasNoCloseMatch(orbit: OrbitData): boolean {
  const best = orbit.members.find((m) => !m.outsidePool && m.similarity !== undefined);
  return best !== undefined && best.similarity! < NO_CLOSE_MATCH_BELOW;
}

/** The single orbit's three closest, no heading: name, then club. */
function ClosestList({ orbit }: { orbit: OrbitData }) {
  const skin = useBlockSkin();
  const { look } = useBlockLayout();
  const value = look === 'editorial' ? skin.fontSerif : skin.fontSans;
  const { density } = useBlockLayout();
  const top = orbit.members.filter((m) => !m.outsidePool).slice(0, 3);
  if (top.length === 0) return null;
  return (
    <section data-slot="orbit-block-closest" aria-label={`Closest to ${orbit.anchor.name}`}>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', rowGap: 6 }}>
        {top.map((m) => (
          <li key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span
              style={{
                fontFamily: value,
                fontSize: 16,
                lineHeight: 1.3,
                color: 'var(--btl-block-ink-1)',
              }}
            >
              {m.url && density !== 'tile' ? (
                <a
                  href={m.url}
                  data-slot="orbit-block-closest-link"
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {m.name}
                </a>
              ) : (
                m.name
              )}
              {m.similarity !== undefined ? (
                <span
                  data-slot="orbit-block-member-pct"
                  style={{
                    marginLeft: 8,
                    fontFamily: skin.fontSans,
                    fontSize: 13,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: 'var(--btl-block-ink-3)',
                  }}
                >
                  {m.similarity}%
                </span>
              ) : null}
            </span>
            {m.club ? (
              <span
                style={{ fontFamily: skin.fontSans, fontSize: 13, color: 'var(--btl-block-ink-3)' }}
              >
                {m.club}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      {hasNoCloseMatch(orbit) ? (
        <p
          data-slot="orbit-block-no-close"
          style={{
            margin: '8px 0 0',
            fontFamily: skin.fontSans,
            fontSize: 13,
            color: 'var(--btl-block-ink-3)',
          }}
        >
          No close match in the data
        </p>
      ) : null}
    </section>
  );
}

/* ── the orbit ──────────────────────────────────────────────────────────── */

/** A pair whose two orbits draw different pools: any outsider, or two pool labels. */
export function acrossPools(orbits: readonly OrbitData[]): boolean {
  if (orbits.some((o) => o.members.some((m) => m.outsidePool))) return true;
  const [a, b] = orbits;
  return !!a?.poolLabel && !!b?.poolLabel && a.poolLabel !== b.poolLabel;
}

/** A face's label under sim-3.x: his short name and his % ("Malen 78%"). */
export function orbitPctLabel(m: OrbitMember): string[] | null {
  if (m.similarity === undefined) return null;
  return [`${orbitSurname(m.name, m.shortName)} ${m.similarity}%`];
}

function OrbitVisual({ orbits, interactive }: { orbits: OrbitData[]; interactive: boolean }) {
  const faces = useFaceSources();
  const labels = (m: OrbitMember) => orbitPctLabel(m);
  if (orbits.length >= 2) {
    const pair = [orbits[0]!, orbits[1]!] as const;
    const anchors = [pair[0].anchor, pair[1].anchor];
    const shortNames = [
      orbitSurname(pair[0].anchor.name, pair[0].anchor.shortName),
      orbitSurname(pair[1].anchor.name, pair[1].anchor.shortName),
    ] as const;
    // The dropdown starts on the player the orbit is centred on.
    const actions = (p: OrbitPlayer, _main?: boolean, centre?: OrbitPlayer) => (
      <StripActions
        key={`${p.id}:${centre?.id ?? anchors[0]!.id}`}
        player={p}
        anchors={anchors}
        centre={centre?.id ?? anchors[0]!.id}
      />
    );
    if (acrossPools(pair)) {
      return (
        <SimilarityOrbitPair
          slot="orbit-block-pair"
          orbits={pair}
          shortNames={shortNames}
          scales={[{ scale: ORBIT_COMPACT }]}
          interactive={interactive}
          motion={interactive}
          faceSources={faces}
          faceLabels={labels}
          faceLabelReach={{ x: 24, y: 8 }}
          renderActions={actions}
        />
      );
    }
    return (
      <SimilarityOrbitCombined
        slot="orbit-block-combined"
        orbits={pair}
        shortNames={shortNames}
        scales={[{ scale: ORBIT_REGULAR }]}
        interactive={interactive}
        motion={interactive}
        faceSources={faces}
        faceLabels={labels}
        faceLabelReach={{ x: 24, y: 8 }}
        renderActions={actions}
      />
    );
  }
  const single = orbits[0];
  if (!single) return null;
  return (
    <SimilarityOrbit
      slot="orbit-block-single"
      orbit={single}
      anchorShort={orbitSurname(single.anchor.name, single.anchor.shortName)}
      scales={[{ scale: ORBIT_SINGLE }]}
      interactive={interactive}
      motion={interactive}
      faceSources={faces}
      faceLabels={labels}
      faceLabelReach={{ x: 24, y: 8 }}
      renderActions={(p) => <StripActions player={p} anchors={[single.anchor]} />}
    />
  );
}

/** The visual, still in a picker tile and while Save image captures it. */
function OrbitBody({ orbits }: { orbits: OrbitData[] }) {
  const { density, capturing } = useBlockLayout();
  // A picker tile is itself a button: no links inside it.
  const shown =
    density === 'tile'
      ? orbits.map((o) => ({
          ...o,
          anchor: { ...o.anchor, url: undefined },
          members: o.members.map((m) => ({ ...m, url: undefined })),
        }))
      : orbits;
  return <OrbitVisual orbits={shown} interactive={density !== 'tile' && !capturing} />;
}

export function PlayerSimilarityOrbitBlock(
  props: GameBlockComponentProps<PlayerSimilarityOrbitDataJson>
) {
  const data = props.config.data ?? {};
  const orbits = (data.orbits ?? []).map(toOrbitData).filter((o) => o.members.length > 0);
  const pair = orbits.length >= 2;
  const aside: ReactNode = pair ? (
    <PairText data={data} />
  ) : orbits[0] ? (
    <ClosestList orbit={orbits[0]} />
  ) : null;
  const frame = baseFrame(props, pair ? 'orbit-pair' : 'orbit');
  // A pair's title opens its Compare page (not in the editor, whose title is a field).
  const compareHref = pair ? pairComparePath(data) : undefined;
  if (compareHref && !frame.titleSlot) {
    frame.titleSlot = <CompareLink href={compareHref}>{frame.title}</CompareLink>;
  }
  // No scope line: the orbit is its own key.
  return (
    <BlockFrame {...frame} context="" aside={aside}>
      <div data-slot="orbit-block" style={{ marginTop: 14 }}>
        <OrbitBody orbits={orbits} />
      </div>
    </BlockFrame>
  );
}
