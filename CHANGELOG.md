# Changelog

All notable changes to `@breakingthelines/viz` are documented in this file.

The format is loosely based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.69.0]

### Changed

- Side by side bars (owner, 18 Dec 2026): per row the winning side's bar is full colour and the losing side's is muted (the same hue at 0.38 opacity, red or white alike). A tie, or a side with no percentile, leaves both full. The values stay at full strength. `LOSING_BAR_OPACITY` is exported.

## [0.68.0]

### Added

- Every name a game block draws opens its BTL page when the block carries the page's url (owner, 18 Dec 2026): league table, team stats, leaders, rankings, fixtures and bracket teams; match result scorers, scoreboard (the score opens the match), quiet competition line, timeline, stats headers, lineups and fan grades, player of the match, missing players; squads, transfers, form, match log, career, tenures, details club and out-and-doubtful rows; a default title opens the subject, and a "Home v Away" title links each team. Same ink as the text and no underline, as in the orbit. Plain text when there is no url, on a picker tile and in a saved image. New `EntityLink` (skin), `href` on `NameCell` and `NumCell`, `titleHref` on `BlockFrame`, and `QuietLines` takes `{ text, href, link }`.

## [0.67.0]

### Added

- Percentile wheel, filled comparison (owner, 18 Dec 2026): `comparisonStyle="filled"` draws a comparison as one filled, stepped shape per player, the subject's in BTL red at about 0.45 opacity over the comparison's in off-white at about 0.25, both with a crisp edge and the category grouping and gaps unchanged. It draws no percentile numbers. Hover, tap or keyboard focus on a metric lights its sector with a faint band and a bold name, dims the other names and opens a callout at the pointer or tap, kept inside the wheel: the stat name, then "Palmer, 41st percentile" and "Rogers, 89th percentile". `subject` (`{ label, href? }`) and the comparison's `label` and `href` name the players and link their names. The default `outline` style is unchanged. `ComparisonBars` takes `names={false}` to leave out the two names above the bars, for a page whose own header names both players. `ordinal`, `percentileText`, `percentileLine`, `placeCallout` and `steppedShape` are exported from the wheel's module.

## [0.66.0]

### Added

- Orbit block (owner, 18 Dec 2026, Film 1 capture): a pair links to its Compare page (`/game/football/compare/<a>-vs-<b>/<slugs>`) from its title, its headline % or verdict, and a "Compare" link under the rows. Every orbit name links to a player page: the face labels ("Malen 78%"), the single orbit's closest list, and the detail strip's name, using the block's player URL or one built from the id and name. A picker tile draws no links. `pairComparePath` is exported.

## [0.65.0]

### Changed

- Match timeline, page mode (owner, 18 Dec 2026): on a wide page the list is two columns round a centre column of minutes, home on the left and away on the right, instead of one column stretched the width of the content. The running score sits beside the minute on the scorer's side, every row has one height, and the hairline under each row is gone; the halves are told apart by one hairline and a centred "First half" / "Second half". A linked name has no underline and turns BTL red on hover. The strip draws each half as one clean line, with no dotted stoppage run. Phone and article layouts are unchanged.
- The strip now draws extra time (found on the 2022 World Cup final, whose 108' and 118' goals had no dot): a match that went to extra time gets four halves, the two extra-time halves 15 minutes each with their own stoppage run, labelled 105' and 120'. `stripX` takes the extra-time reach as an optional last argument and `stripSegments` lays the halves out; `TimelineModel` gains `reachEt`. The last mark and end label no longer clip at the right edge.
- The strip's marks are placed by `placeMarks`: goals and reds keep the lane, quiet marks never move them.

### Added

- With `events: "all"` the strip also marks yellow cards (a 4x6 card), substitutions (the two arrows, ink 3) and VAR checks (a small outlined screen), smaller and quieter than goals and reds. Marks that share a minute stack outward in levels so none hides another, and the strip grows to fit. Each is focusable and tapping or hovering it lights its row, as a goal does. Articles keep goals and reds only.
- `SectionHeading` takes `quiet` (no rule) and `align`.

## [0.64.0]

### Changed

- Match timeline, page mode (owner, 18 Dec 2026): the assist line is now a small bent pass arrow (Phosphor ArrowBendDownRight, inlined) and the player's name, with no visible word "Assist". "Assist " stays in the text for screen readers, visually hidden, so they still hear "Assist X". With icons off the line still reads "Assist X". The boot is gone. The two other candidates (a circled up-right arrow and a runner) are in the `AssistIconCandidates` story.

## [0.63.0]

### Added

- Match timeline icons (owner, 18 Dec 2026): a glyph per row in a fixed column between the minute and the crest, sized to the row's text, with no chips or tiles. Goal and penalty a filled ball, own goal an outlined ball (the strip's hollow ring), missed penalty a dimmed ball struck through, yellow and red cards in the block's card colours, second yellow a red card over a yellow one, substitution the two arrows, VAR a monitor, and a small boot before "Assist X". Shootout kicks get the ball too. The ball, arrows, monitor and boot are Phosphor's, the set the match page's header and scorer list draw, inlined so the block adds no dependency.
- `extra.icons: "on" | "off"`. On by default in page mode (`chrome: "none"`), off otherwise, so articles and share cards are unchanged. The inline card chip beside a name is replaced by the icon when icons are on.

## [0.61.0]

### Added

- Match timeline, for a host page (owner, 17 Dec 2026), all through `config.options.extra` and all off by default, so articles and share cards are unchanged:
  - `chrome: "none"` draws the strip and the list alone, with no title row, crests, names or big score, for a page whose header already shows them. The minute and the "Assist X" line move from the grey ink to ink 1 and ink 2 in this mode.
  - `events: "all"` adds yellow cards (with the reason), substitutions (the player on, "For" the player off) and VAR checks to the list, in the same row grammar. The strip still shows goals and red cards only.
  - `order: "newest"` lists the latest first, halves and the shootout included; the default is oldest first.
  - `liveMinute` ("67", "90+3") and `livePhase` ("HT") draw a live marker on the strip with its minute, dim the line after it and grow the stoppage run past the announced time.
- `BlockFrameProps.bare`: the visual alone, with no title line or hero (editorial and annotated).

## [0.60.0]

### Added

- Article card and profile card blocks (`article-card`, `profile-card`, protos 0.278.0), for the host that holds the record to build. Article: cover, title, creator (avatar, name, @handle), the site name and date. Profile: avatar, name, @handle and the public counts the profile shows. New subject kinds `content` and `profile`, and a `card` submenu (not for the editor picker).

## [0.59.0]

### Changed

- Density: `'chat'` is retired. A block draws as an article everywhere (a Regista answer, an agent's card), narrow below 560px by its width. `'chat'` stays in `GameBlockDensity` for one release as a deprecated alias that draws exactly like `'article'`; `resolveDensity` is exported. The Chat stories are removed.

## [0.58.0]

### Added

- Orbit block: the sim-3 % (owner, 17 Dec 2026). Under a sim-3.x model (`GameBlockOrbit.model_version`), each closest name and each face carries its % ("Malen 78%"), and a pair is headed by the pair's one % ("75%") in place of the verdict. Older models' blocks are unchanged. No hint text.
- Face labels on a live orbit show while no card is open (`faceLabels` was still-only).
- Generated types synced to protos 0.278.0.

### Changed

- The orbit's accessible name says "nearer means more similar".

## [0.57.0]

### Changed

- `SeasonTotals` poster: the rate sits directly under the lead figure and the bars run across the full width below it, instead of a left column holding the rate beside a right column of bars. The empty lower-left corner is gone (owner, 16 Dec 2026).

## [0.56.0]

### Changed

- Game blocks draw no BTL wordmark footer on a page, in a widget, a Thought or a preview (owner, 16 Dec 2026). The footer is still in the DOM (`data-block-colophon`, wordmark `data-block-brand`) and the export path reveals it, so Save image and Share keep the BTL mark in the picture file. A licensed provider's mark is always drawn.

### Fixed

- `SeasonTotals` poster: the rate ("0.14 per 90") sits directly under the lead figure instead of floating mid-band beside the rows.

## [0.55.0]

### Fixed

- `LineupPitch`: on the Turf pitch the builder's empty rings, "+" marks, role labels, surnames and run arrows are solid white (owner: "Why is the text not white when I click Pitch View?"). They used Figma's greys for the dark pitch, `#888888` and `#cccccc`, which are 1.37:1 and 3.03:1 on Turf's `#37803a`; white is 4.87:1. A custom pitch colour draws them in the label colour the host resolved for it. The dark pitch keeps the greys (4.65:1). New export `lineupRingInks(theme, grassColor, labelColor)`.
- `LineupPitch`: a reader's empty slot on Turf is drawn solid, not at 30% (its ring and role label were 1.73:1 and 1.36:1 on the grass). The dark pitch keeps the faint slot.

### Added

- `LineupCardCarousel`: Left and Right on the focused track move one view, Home and End go to the ends. Up and Down are left to the page. Keys pressed on a control inside a slide are left to that control.
- `LineupCardCarousel`: previous and next arrows beside the indicator bars, for a fine pointer only (a touch screen swipes). Disabled at the ends and out of the tab order, since the keyboard already has the track's keys and the bars.

## [0.54.1]

### Fixed

- `SeasonTotals`: a locked per 90 row shows the public season total in its place, and a locked per 90 draws no empty "per 90" line, so the poster look never shows a single number on a card a signed-out reader sees (owner, 2026-12-16).

## [0.54.0]

### Added

- `LineupShareCard`: a legibility scrim over the photo (owner: "a filter on top of it so you can clearly read names"). A light 10% darken everywhere, then gradients weighted to where the type sits: from the right across the XI column, from the bottom across the title band, from the top across the club name. Each is as strong as white type needs over the brightest part of the photo under it (4.5:1 for the names and the club, 3:1 for the large title), capped at 86% so the photo stays a photo, and absent over a dark photo. The scrim is the photo's dominant colour darkened to 8% lightness and desaturated (the kit colour when the photo has no colour of its own), not grey. A busy photo gets a 6px blur (at 1000px) behind the XI only, feathered at its inner edge. Plain gradients and a CSS blur, so a capture matches the screen.
- The strength comes from the photo's tone, measured once when the photo is set: `measureHeroTone(file)` downsamples it to a 20x20 grid of relative luminance and finds its dominant colour (`LineupHeroTone`). The host stores the tone with the card and passes it as `heroTone` (`LineupCardViewData.heroTone`); the card crops the grid at render for the ratio and focal point (`lineupShareScrim`, pure). No pixels are read at view time. A photo with no tone gets the scrim a white photo needs.
- New exports: `measureHeroTone`, `heroToneFromPixels`, `lineupShareScrim`, `lineupShareTextRegions`, `scrimTint`, `relativeLuminance`, `contrastRatio`, `HERO_TONE_COLS`, `HERO_TONE_ROWS`, `SHARE_SCRIM_OVERALL`, `SHARE_SCRIM_MAX`, `SHARE_SCRIM_BUSY`, and the `LineupHeroTone`, `LineupShareScrim`, `LineupShareScrimRegion` and `ShareRect` types. `LineupShareCard` takes `heroTone` and `kitColor`; `lineupShareLayout` also returns `xiWidth`, `xiHeight`, `titleWidth` and `titleBand`.

## [0.53.0]

### Fixed

- `LineupCardCarousel`: the slide showing is the large one, centred. Every slide is now one full turn of the track, so a share card after a full-width leading slide is no longer drawn small and off to one side while the leading slide stays in view, cut off at the edge. Inactive slides are dimmed and drawn at 90%. A card is drawn at the host's scale (`viewScale` or `--btl-lineup-view-k`) unless that is wider than the track, in which case it is drawn as wide as the track. A resize keeps the slide showing in the middle.
- `LineupShareCard`: descenders are never clipped. The title and the names have a 1.2 line height (it was 1, and the title clipped to it, so "Eng" lost the tail of its g).
- `LineupShareCard`: a long title wraps at word breaks onto two lines, or three below 40% of its size, instead of ending in an ellipsis, and the XI moves up to clear a tall title. Long surnames shrink the XI column so it stays inside the card. Squad numbers are 28px on a 44px name (were 20px). A kit number colour too dark to read on the card (England's navy, a near-black) falls back to white (`shareNumberColor`, exported).

### Added

- `LineupShareCard`: with no photo, the card shows the empty magazine issue's artwork (design-system `FaceDOM`'s cover with no photo): the page tone, the page doodle at 50% and a 35% scrim. New prop `placeholderImageUrl` and `LineupCardViewData.placeholderImageUrl`, default `LINEUP_SHARE_PLACEHOLDER_URL` (`/textures/mag-doodle.png`, served by the host as it is for the magazine). New export `LINEUP_SHARE_LINE_HEIGHT`. `lineupShareLayout` takes the surnames as an optional fourth argument and returns `titleLines`, `nameMaxWidth` and `xiCentre`.

## [0.52.3]

### Fixed

- Poster look: the hero figure's unit sits beside it on its baseline ("30 goals"), in the figure's face at about a quarter of its size, instead of in a line under the art. A lone "30" read as a squad number.

## [0.52.2]

### Changed

- `FormChart`: the opponent's crest sits under every bar on wide charts too, with the short name under it. Before, only narrow charts drew the crest.
- `FormChart` band mode: the Average rating box takes the rating band colour (red under 6, yellow, green, teal from 8) with white digits.

## [0.52.1]

### Fixed

- `renderOverlay` positions: the pitch SVG letterboxes its viewBox inside its 3:2 (or 2:3) box, so slot centres are now mapped through the box's measured size and the letterbox offsets. Before, the builder's action ring sat up to 50px off its player.
- `markerStyle: 'ring'` sizes and editable hit areas use the scale the pitch is really drawn at, so a 44px hit area stays 44px when the drawing is height-bound. Published markers are unchanged.

## [0.52.0]

### Added

- `ArchetypeListItem.icon`: a badge drawn left of the name, as in Gab's Archetypes rows (Figma 3808:9130); the platform passes the design system's `ArchetypeIcon`. When any item has one, every row's name column widens by 30px (room for a 22px icon and an 8px gap) so the names stay aligned. Without icons the list renders exactly as before.

## [0.51.0]

### Added

- On and off the ball (Figma 3444:9255, 3444:9155): `LineupSlot.onBall` holds a slot's in-possession position and `LineupPitch`'s `state: 'on'` draws it. `LineupCardPitch` and `LineupCardViewData` take `state` too. Unset or `'off'` draws `x`/`y` exactly as before.
- In-possession shapes 3-2-5, 2-3-5 and 3-1-6 in `getFormationTemplate`, listed in `IN_POSSESSION_FORMATION_OPTIONS` (kept out of `FORMATION_OPTIONS`).
- Runs (Figma 3444:9550): `LineupSlot.run` holds a run id and `LineupPitch` draws a short dashed arrow beside a filled marker, pointing the way the run goes from the player's side of the pitch, in every orientation and marker style. `showRuns={false}` hides them. `LINEUP_ROLE_GROUPS`, `lineupRoleGroup`, `lineupRunDirection` and `lineupRunVectors` hold the role menus: the full back list (Overlap, Underlap, Hold Width, Invert) is Gab's; the others are marked `fromFigma: false` for review.
- `markerStyle: 'ring'`: the builder's drawing from Figma 3414:27382 (42px photo circles with a soft glow on a 706px pitch, grey dashed empty slots with "+" and the role).
- `renderOverlay`: HTML laid over the pitch box, with each slot's centre as percentages and the drawn marker radius, for the builder's action ring and popovers.

### Unchanged

- A lineup with none of the new fields draws the same markup as 0.50.0; `lineup-legacy-render.test.ts` pins it against snapshots written from 0.50.0.

## [0.50.0]

### Added

- `LineupCardVariant.ratio` and `lineupShareVariant(ratio)`: a card view that draws `LineupShareCard` (Figma 3478:10945) at one of the five ratios, at its export size. `LineupCardView` and `LineupCardCarousel` render it, and `lineupCardVariantSize` gives any view's true size so the gallery scales every view alike.
- `LineupCardViewData` gains `clubName`, `competition`, `season` (share-card views) and `pitchView` (`'default' | 'turf' | 'zones'`).
- `LineupCardPitch` takes `pitchView`: `turf` draws the turf pitch, `zones` the 18-zone overlay. Absent or `default` renders exactly as before, so the four original card views are unchanged.

## [0.49.2]

### Fixed

- `LINEUP_SHARE_RATIO_LABELS` now reads Tall, Wide, Square, Vertical, Widescreen, as in Gab's ratio menu (3413:26698).
- `LineupShareCard` title: the box now ends at the right margin (it ran past the card on 2:3, 9:16 and 1:1 and was cut mid-word), a long title shrinks to fit down to 45% and then ends in an ellipsis. `lineupShareLayout` takes an optional title and returns `titleLeft` and `titleMaxWidth`.

## [0.49.1]

### Fixed

- Form chart, band mode, narrow widths: the venue "(H)" or "(A)" sits on its own
  line under the score, so a score such as "2-0" is no longer cut with an ellipsis.
  (Merged as 0.48.1 after 0.49.0 had already shipped, so it never published.)

## [0.49.0]

### Added

- `LineupShareCard`: the lineup share card from Figma 3478:10945 at each of five ratios, `'2:3' | '3:2' | '1:1' | '9:16' | '16:9'`, laid out in px at the export size in `LINEUP_SHARE_CARD_SIZE` (1080x1620, 1620x1080, 1200x1200, 1080x1920, 1920x1080). Full-bleed photo, the BTL mark top left, the club name top right in normal case, the XI right-aligned with small `numberColor` numbers and a "C" after the captain, competition and season set vertically on the left edge only when both are given, and the title large at the bottom. No formation footer. `lineupShareLayout`, `LINEUP_SHARE_RATIOS` and `LINEUP_SHARE_RATIO_LABELS` are exported for the host's ratio menu. The existing `LineupCard` is unchanged.

## [0.48.0]

### Changed

- Rating bands revised by the owner: 8.0 and up teal (`#00bfb9`), 7.0 to 7.99
  green (`#19bf00`), 6.0 to 6.99 yellow (`#d9b800`), under 6.0 red (`#bf0000`),
  all DS rating tokens. The dark green of 0.46.0 is dropped.
- The band follows the raw rating again (5.99 is red). Rounding to one decimal
  is gone.
- New `formatRating`: a provider rating prints with two decimals (5.96, 8.20).
  The Form chart (bars, value boxes, accessible names), the player Form bars,
  Form and Match log blocks use it. Fan grades keep their one decimal.
- Form chart value boxes are 38 wide (was 34) for the extra digit.
- White contrast: 6.5:1 on red, 2.5:1 on green, 2.3:1 on teal, 1.9:1 on yellow.

## [0.47.0]

### Added

- `LineupPitch` `markerStyle="tile"` (default `"disc"`, so the match page does not change): the builder tile from Figma 3444:9351, a grey card with a square photo and the surname. The photo is 64/721 of the pitch width and never under 32px, the name never under 11px, and editable markers and empty slots keep a 44px hit area. `PlayerMarker` takes the same `markerStyle`, and `PlayerTile` is exported.
- `Pitch` / `LineupPitch` theme `"turf"` (pitch `#37803a`, 5% white markings; `TURF_CARD_COLOR`, `TURF_PITCH_COLOR`, `TURF_LINE_COLOR` exported) and `zones="eighteen"`: a 6 by 3 grid of 0.5px dashed lines in both orientations, no numbers. `EIGHTEEN_ZONES` and `zoneAt` expose the geometry numbered as Figma 3444:8786, zone 1 at the own-goal end left, zone 18 at the opposition end right.

## [0.46.0]

### Changed

- Rating bands are the owner's: 8.0 and up light green (`#19bf00`, replaces teal),
  7.0 to 7.99 dark green (`#128c00`), 6.0 to 6.99 yellow (`#d9b800`), under 6.0
  red (`#bf0000`). The band still follows the printed one-decimal value, so 5.95
  to 5.99 (printed 6.0) is yellow. Ink stays white. White contrast: 6.5:1 red,
  4.4:1 dark green, 2.5:1 light green, 1.9:1 yellow.

## [0.45.1]

### Changed

- `ratingBandInk` returns white on every band, as Gab draws the Form value
  boxes (Figma 3808:9470). 0.44.0 used dark ink on teal, green and yellow for
  contrast. White is 1.9:1 on yellow, 2.4:1 on green and 2.3:1 on teal.

## [0.45.0]

### Added

- Orbit similarity v2: `OrbitMember` takes `confidence` (`'high' | 'medium' | 'low'`) and `levelRelation` (`'similar' | 'higher' | 'lower'`). `singleOrbitFaces` and `pairOrbitFaces` skip low-confidence members when choosing the nearest three (the dot stays), and the hover card adds "Low confidence" and "A level above" / "A level below". `faceCandidates` is the shared rule.

## [0.44.0]

### Added

- `ratingBandColour`, `ratingBandInk` and `RATING_BANDS`: Gab's four rating
  bands (Figma 3808:9506-9544). 8.0 and up teal, 7.5 to 7.99 green, 6.5 to 7.49
  yellow, under 6.5 red, no rating grey.
- `FormChart` `colourMode: 'band'` (Figma 3808:9470): band colours, a value box
  above each bar, a dashed line at the window's average rating, and the score
  as "5-1 (H)" under each bar. The default stays `'ramp'`, so other callers do
  not move. Band mode also draws the 5 to 10 axis and the summary as filled
  boxes (3808:9476, 3808:9491-9503).

### Changed

- Bands use the printed one-decimal rating, so a printed 7.5 is always green
  and a printed 6.5 always yellow. Value-box ink is dark on teal, green and
  yellow (white on those was 1.9:1 to 2.5:1) and white on red. This differs
  from Gab's frame on contrast grounds.

## [0.43.1]

### Fixed

- Orbit detail strip: the selected player's name links to the player page when the member carries a `url` (owner, 2026-11-18).

## [0.43.0]

### Added

- **Face names on a still orbit** (owner, 2026-11-18), for the share cards.
  `SimilarityOrbit`, `SimilarityOrbitCombined` and `SimilarityOrbitPair`
  take `faceLabels` (`OrbitFaceLabels`: a member and his orbit to the lines
  beside his face, his name then a quieter line such as "85% similar") and
  `faceLabelReach` (`OrbitFaceLabelReach`: px a label may reach past the
  orbit's box, to the card's padding). Labels are drawn only with
  `interactive={false}`: 13 px and 12 px, with a halo, on the side away
  from the centre, moved to another side when that one runs out of room or
  would cover another face.
- `placeFaceLabel` (`FaceLabelSide`, `FaceLabelSpot`): where a label goes,
  as a pure function.
- `ORBIT_CARD`: one orbit on a share card, the single orbit's field with
  38-unit faces.

## [0.42.1]

### Fixed

- **The orbit never paints finished before its arrival** (owner, prod,
  2026-11-18). A client-mounted orbit (a Regista answer) showed every face in
  place for one frame, then went empty and animated in. `useOrbitMotion`
  decided motion in a passive effect, which runs after the first paint; it
  now decides in a layout effect, before it, so the first frame is the
  arrival's start. A story test mounts the orbit from a timer, as a stream
  event does, and fails if the faces are not hidden with their arrival
  attached when React commits.

## [0.42.0]

### Fixed

- **Duel rows follow game-service's choice** (owner, 2026-11-18). The duel
  poster drew its three rows from the widest percentile gaps across every
  metric, so two attacking midfielders led on duels and tackles, and a
  question "in attack" left the rows unchanged while the answer cited shots
  and goals. `duelMetrics` now draws the rows in `options.extra.rows`
  (metric keys in order, chosen by game-service for the position group and
  the question's facet) and falls back to the widest gaps only without it.

## [0.41.0]

### Added

- **Similarity orbits** (owner, 2026-11-17), in `SimilarityOrbit`,
  `SimilarityOrbitCombined` and `SimilarityOrbitPair`:
  - The pointer on a dot or a face makes him the hot player: a pointer
    cursor, his dot grows, the rest fade a little. Faces are hover targets.
  - A hover card beside him (headshot, name, club, how similar and where he
    sits): "73% similar to Haaland", "16th closest of 157 strikers"; on a
    combined or paired orbit one line per orbit, "78% like Mbappé, 6th
    closest". Keyboard focus shows it too; a tap opens the strip, which now
    carries the same lines.
  - A line from the centre to him, a faint ring at his distance and his score
    on an opaque label.
  - `spotlight` (`OrbitSpotlight`): lights the members who play a role and
    fades the rest, with a caption ("Box Threat: 18 of the 157 other
    strikers").
  - Every label (card, score, caption) sits in one top layer above faces,
    stems and the centre; the card is measured and kept on screen.
  - Motion: the first time an orbit is on screen its dots settle out from the
    centre by rank; a re-centred combined orbit glides every dot to its new
    place (replacing the fade and turn). Off under reduced motion and with
    `motion={false}`.
- `OrbitMember.similarity` and `OrbitMember.roles`; `orbitCardLines`,
  `pairCardLines`, `placeWords`, `spotlightIds`, `spotlightLine`, `placeCard`.

### Changed

- Stems are wider and longer: 2 px on one player's orbit and 3 px on a
  combined pair, at least `STEM_MIN` (12 units at the regular scale) long.
- The hover name tag is replaced by the card.

## [0.40.1]

### Changed

- **Percentile wheel**: the wheel words read on their own. Counts are plain
  nouns and every rate ends in %: "NP goals", "On target %", "Pass %",
  "Dribble %", "Fouls won", "Duels won", "Duel %" (were "Goals", "On target",
  "Accuracy", "Success", "Fouled", "Duels", "Win rate"). Duels are drawn as
  their own family when the template sends one (game-service#321).

## [0.40.0]

### Changed

- **Player comparison**: the two players' names in the keys, rows and wheels
  prefer the subject cards' stored short names (`GameBlockSubjectCard.short_name`,
  protos 0.234.0: "Bruno Fernandes", "Son") and fall back to
  `playerShortName`. `GameBlockSubject.shortName` carries it.

## [0.39.0]

### Changed

- **Player names**: every block that prints a player's short name prefers the
  stored one, identity's `Player.short_name` carried as
  `GameBlockRef.short_name` ("Kolo Muani", "Bruno Fernandes", "Son", "Rodri"),
  and falls back to `playerShortName` when it is empty. This covers the
  timeline rows and strip labels, scorers, fan grades, player of the match and
  the similarity orbit. New helper `playerShort(ref)`.
- **Similarity orbit**: `orbitSurname(name, shortName?)` takes the stored
  short name and otherwise uses `playerShortName`; its own particle list is
  gone, so "Alexis Mac Allister" is "Mac Allister" there too. `OrbitPlayer`
  carries an optional `shortName`.

## [0.38.4]

### Fixed

- **Match timeline**: shootout kicks are read from game-service's mark, the
  detail "Penalty shootout" on a penalty goal or missed penalty
  (`SHOOTOUT_DETAIL`). When a block carries the mark, only marked kicks are
  kicks, so an unmarked penalty at 120+1' stays a goal. Blocks stored before
  the mark still fall back to the shootout score and the penalty events from
  120' on.

## [0.38.3]

### Fixed

- **Match timeline**: a match decided on penalties lists its shootout after
  extra time under "Penalty shootout": each kick in order, the taker, Scored
  or Missed, and the running shootout score. Kicks are no longer counted as
  goals, in the running score or on the strip. The stored feed does not mark
  kicks, so they are read from a detail naming the shootout, else from the
  shootout score and the penalty events from 120' on.
- **Player names**: one short-name rule, `playerShortName`, mirrored from the
  design system with the same test table. Compound surnames stay whole ("Di
  María", "Mac Allister", "van Dijk", "ter Stegen", "Al-Dawsari") and the
  provider's short form wins when given. `surname` in `football/lib`, the
  block skin and the player blocks all use it, and the result board prefers
  identity's short name.

## [0.38.2]

### Fixed

- **League fixtures**: a knockout round is titled by its own name ("Round
  of 16", "Semi-finals") instead of the competition's. A numbered round
  still reads "Matchday 10", and a span of days keeps the competition's
  title.

## [0.38.1]

### Fixed

- **Team form poster, narrow**: the pace label ("10.5 at 2.1 per game")
  wraps instead of running past the block's edge, and the opponents under
  the points line use their full short names at 10px instead of being cut
  to seven letters.

## [0.38.0]

### Changed: player blocks in the block style

- **Percentile wheel**: the wheel, then every metric under "vs Premier
  League strikers, per 90": its name, the per 90 value (bold from the 50th
  percentile up) and a bar to the percentile, red from the 50th up. Side by
  side on a wide block. `compact` stays the wheel alone.
- **Comparison**: the `scales`, `rows` and `bars` views draw both players
  from a shared centre under "Per 90, vs Premier League strikers" (or
  "each vs own league and position"): the subject's value and red bar on the
  left, the other's white bar and value on the right, the leader bold. The
  season totals comparison draws totals (with minutes) and per 90 the same
  way, to the larger value. The wheel, two wheels, differ, strip and duel
  views are unchanged.
- **Form**: "Average rating" and "Last match" as fact rows, then a column
  per match (10, 6 narrow): rating, a bar on a 5 to 10 scale (red at or
  above the average), opponent, score, "1G 1A"; the average dashed.
- **Match log**: date, "v Chelsea" or "at Brentford", score, minutes
  (wide), G, A and rating, eight at most.
- **Season trend**: under "Per 90, vs Premier League strikers each season",
  a column per season, each cell the per 90 value over a bar to the
  percentile. Both views draw the table.
- **Career**: club (years wide), Apps, Goals, Assists and a Total row.
- **Transfers**: month, "Dortmund to Man City", fee.
- **Absences**: start date, reason, "to 12 Nov, 3 games missed" or
  "ongoing".
- **Archetypes**: under "Fit vs Premier League strikers", each archetype
  with a bar to its fit.
- **Similar players** (list view): under "Most similar, <pool>", name, club
  (wide), a bar and the similarity.
- **Details**: genuine label and value pairs (Club, Position, Born with the
  age, Nationality, Height, Foot, Contract) beside the title on a wide
  block.
- **Honours**: one row per competition with the seasons won and runner-up.
- List blocks with no hero name their annotated loop's target.

## [0.37.0]

### Changed: the game block style (frame, tokens, shared rows)

One style for every game block (block-style spec, approved 16 Nov 2026).

- **Title art.** Every block with `media` draws its subject picture left of
  the title, 12px from it: a round headshot (40px, 32px narrow) or a crest
  (36px, 28px), two for a pair (a comparison, a match), the BTL mark when a
  picture does not load. `titleArt={false}` leaves it out; league blocks have
  no title art and keep their crests in the rows. `titleFace` is deprecated.
- **No line under the title.** `context` is optional and never drawn (it
  stays in the data and the alt text). The title is the entity name alone, Le
  Monde Journal bold 30px (24px narrow) in editorial, Inter bold in annotated,
  Inter bold at 1.25x on the poster's art.
- **The hero** is the figure with its unit word after it, 96px (72px narrow),
  the unit in italic ink 3. Baseline items are no longer drawn under it.
- **Layout.** Title, hero, then the body 22px under (18px narrow), stacked at
  every width; `split` puts title and hero on the left (280px) of a wide
  block. The colophon sits 24px under the body.
- **Poster crests.** A club's crest, or a match's two, are halftoned in the
  browser (`halftone()` with `tone: 'flat'`, the dot count following the
  drawn size) and sit straight on the colour fields: home under the title,
  away or a lone club on the right. No paper disc.
- **Annotated** draws one crayon loop on the block's target, else the hero.
- **Tokens.** `cardYellow`, `cardRed`, `sideHome`, `sideAway`, and the size
  scale `BLOCK_SCALE` (title, hero, word, label, number, row height 38/34,
  label column 104/78, gaps) with `useBlockScale()`.
- **Shared rows** (`skin/rows.tsx`): `FactRows` (a genuine label and value
  pair, the Orbit pattern), `SectionHeading`, `Section`, `Sections`, `Row`,
  `Rows`, `NameCell`, `StatCell`, `LabelCell`, `NumCell`, `Num`, `CrestCell`,
  `Bar` and `QuietLines` (at most two). `BlockRows` takes the shared row
  height with numbers right-aligned in Inter.
- **Names** (`skin/names.ts`): `clubName` drops the club form ("Liverpool
  F.C." is "Liverpool"; "Paris FC" keeps it), `clubShort` ("Man City"),
  `clubFit` (the short form on a narrow row) and `surname`. Team and match
  titles use them; `teamCrestSrc` reads a club's crest from the media CDN by
  id.

### Changed: match blocks in the block style

- **Result**: the score with each side's scorers mirrored under it (home
  right-aligned, away left-aligned, "Barry 56', 61'"), then two quiet lines
  ("Premier League, Matchday 10"; "6 Nov 2026, Hill Dickinson Stadium"). The
  poster sets the score in the condensed face on the art's lower edge.
- **Stats**: two bars per stat from a shared centre under the clubs' short
  names, the leading side red and bold; no score hero.
- **Missing players**: a section per club, each player with the reason (and
  "doubtful" when not out); no counts.
- **Player of the match**: titled by the player, the grade as the hero ("fan
  grade, 1 is best") drawn on the 1 to 6 scale, then Club and Votes, and the
  match in two quiet lines.
- **Fan grades**: a section per graded side ("Arsenal, fan grade, 1 is
  best"): the starting eleven and any graded substitute, shirt number, name,
  the grade on a bar and the grade. Both views draw the rows.
- **Predictions**: each outcome's share against 100, the most backed in
  red, then Most picked, Readers and Result as fact rows.
- `ScoreBoard`, `scorerRuns` and `matchQuietLines` (`parts/match-board.tsx`).

### Changed: team and manager blocks in the block style

- **Form**: "Last 5:" and "Season:" points per game as fact rows, then the
  matches newest first: date, crest, "Nottingham Forest (A)", the score
  with the club's goals first, and W (red), D or L. The poster adds the
  points line: the red line ends "4 points", the dashed one "10.5 at 2.1
  per game". No 3 point ceiling, no result tiles.
- **Squad**: by position group in the label column (a section heading on a
  narrow block), shirt number, name, and age when the data has it.
- **Goal timing**: scored above the line in red, conceded below in ink 4,
  each with its count; "Scored 24" and "Conceded 9" as the side labels.
- **Season totals**: "Record: 7 won, 0 drawn, 3 lost", then each stat under
  "vs Premier League clubs" with a bar for the club's place. No ordinals or
  medians.
- **Out and doubtful**: "Out" and "Doubtful" sections, each player with the
  reason. No counts.
- **Transfers**: "In, Summer 2026" and "Out", permanent moves only (loans,
  returns from loan, duplicates and moves within a club left out): date,
  player, the other club with the fee.
- **Honours**: one row per competition with the seasons won and runner-up
  and the count won.
- **Manager record**: titled by the manager with the current club's crest;
  Club, Since and Win rate as fact rows, then each spell as a span on one
  time axis with its length. Youth sides are left out.
- `InFrame` reads the frame's layout inside the frame: a block's own hooks
  run outside `BlockFrame` and saw the narrow default.

### Changed: league blocks in the block style

- **Table**: place, crest, club, P W D L GD Pts (P GD Pts narrow), points
  bold, the highlighted club bold. No "6 of 20" note.
- **Fixtures**: titled "Matchday 10" from the provider round (a date-keyed
  prediction round keeps the competition name), grouped by day ("Saturday 7
  November", "Sat 7 Nov" narrow), home right-aligned, the score or UK
  kick-off centred, away left-aligned; a postponed game shows its status.
- **Player rankings and leaders**: one board under the stat ("Key passes
  p90, wingers"): name, club (wide), a bar to the leader, the value. A
  several-stat board's heading reads "Key passes p90" for a per 90 stat.
- **Team stats**: a board per stat (the five best clubs), two across when
  wide; abbreviated column labels in words ("Pts" is "Points").
- **League strength**: rows under "Index", the block's league in red.
- **Bracket**: a section per round; two-legged rounds head "Leg 1", "Leg 2"
  and "Aggregate" (the word kept at every width), one-game rounds "Score";
  the side through bold, the other in ink 3.

### Changed: the match timeline (direction B, strip plus stack)

- **Timeline** draws the small score, a minimal strip and the goals and red
  cards as a list under "First half" and "Second half". The strip: dots
  only (an own goal a hollow ring, a red card a red card), home above the
  line and away below, a crest at the start of each lane; each half its own
  segment running on by its stoppage time, so 90+2' and 90+6' sit apart and
  in order. Each row: the minute, the side's crest, the player's headshot
  (the crest when there is none), the name, how it came ("Assist
  Mazraoui", "Penalty", "Own goal", "Second yellow", "Red card") and the
  running score ("2-2"). No substitutions, yellow cards or VAR checks.
- **Interaction** (articles and Regista): each row with a player id links
  to the player's page, with a quiet highlight on hover or focus; each
  strip dot is focusable ("Dorgu 90+6', 4-4") and lights its row on hover,
  focus or tap. A saved image is drawn still.
- `timelineModel` (`parts/timeline-model.ts`) cleans a stored feed the way
  game-service now does: sorts stoppage time, folds a yellow and a red into
  one "Second yellow", drops bench cards, duplicates, self-assists and an
  own goal's assist, and drops a scorer-less goal ruled out by VAR when the
  goals would outrun the score. Rows use identity's short name when the ref
  carries one.
- `titleNarrow`: a match's default title uses club short forms on a narrow
  block ("Man United v Aston Villa").

## [0.36.0]

### Changed: no ordinals, medians or pool counts on any block

- **Percentile wheel.** The lead line ("99th Median 1.21 vs 49 Premier
  League wingers") is gone, and there is no lead stat. `wheel` (the default,
  so stored blocks keep their look) and `wheel_rows` draw the wheel, then
  every metric's per 90 value under the pool heading ("vs Premier League
  wingers, per 90", no count). New view `compact`: the wheel alone, for card
  sets. `rows` is the rows alone. The wheel's slices keep their percentiles;
  rows show the value only. `groupLabel` never prints a count.
- **Comparison.** Heroes are the subject's per 90 value with the second
  player's beside it, never an ordinal; the rows view drops its percentile
  columns.
- **Season trend.** The hero is the latest per 90 value; the rows view shows
  per 90 values by season, not percentile ordinals.
- **Player rankings.** No Pct column, no median line, no median tick, no
  pool count in the scope ("Key passes, wingers").
- **Team season totals and stats.** No rank ordinal, no "1st of 20", no
  Median column, no median tick. League team stats drops its median row.
- **League strength** drops "10 of 52 leagues".
- **Median ticks** are no longer passed to any scale (manager tenures, fan
  grades, rankings).

## [0.35.1]

### Added

- **Player rankings draws several stats.** When the block carries
  `categories` (protos v0.231.0: a general ask's leaders across goals,
  assists, key passes and tackles, or a position's key stats), it draws one
  small board per stat, two across from 480px and one under another below.
  Each board is a section heading over a strong hairline, then five rows:
  the name, the club in its short form and the value. Paid boards read
  names, clubs and values from their cells. A one-stat ranking draws as
  before.
- `LeaguePlayerRankingsCategoryJson`, and `categories` on
  `LeaguePlayerRankingsDataJson`.
- The generated `game_block_pb.ts` is synced to protos v0.231.0.

## [0.35.0]

### Changed: the Player season card

- **Season totals is rebuilt as the season card.** One stat leads: its
  total, then "1.02 per 90" (never "Per 90 1.02"). The other stats are
  bars headed by the group they are ranked in ("vs Serie A strikers"):
  each stat, its per 90 value and a bar whose fill is the percentile.
  - No ordinals ("97th"), no median ticks or labels, no group counts, no
    team rank line and no appearances or minutes line.
  - A stat with no percentile (a cup, too few minutes) draws its per 90
    value with no bar.
- **The poster is the default look.** `GameBlockRegistryEntry.defaultLook`
  (`'poster'` for `player-season-totals`), `defaultLookFor(id)`, and
  `toGameBlockConfig` uses it when the spec has no look. A player with no
  cut-out (no pre-rendered halftone and no headshot) draws his percentile
  wheel for the same season from `data.wheel`, inside
  `[data-season-fallback="wheel"]`; with no wheel either, the editorial
  look. The `wheel` view (`options.view`, Regista's "show it as a wheel")
  draws the wheel whatever the look. A crest alone no longer makes a season poster.
- **`PercentileWheel` `marks`**: `false` draws the wedges and labels with
  no percentile numbers and no dashed median ring. The season card's wheel
  and the Percentile wheel block pass it (owner: the season card's wheel
  style for every player wheel block).
- `PlayerSeasonTotalsDataJson.groupPhrase` and `.wheel` (protos#321).
  `src/generated/game` carries the new fields.
- The wheel's and the season trend's locked hero read "1.02 per 90".

### Added: a face beside the name

- **`BlockFrame` `titleFace`**: in the editorial and annotated looks, a
  small round headshot (or the crest) beside the title, from `media`; the
  BTL mark when there is no picture (owner: player and team blocks show the
  headshot or crest with the name). The season card's editorial and wheel
  looks and the Percentile wheel block pass it; the poster keeps its
  cut-out.

### Added: one set of actions per surface

- **`GameBlockView` `actions`**: `'frame'` (default) draws the quiet
  download icon on hover, as in an article; `'host'` draws none, for a
  host that draws its own Share and Save image row under the block
  (Regista). `BlockActionsContext` and `BlockActions` from the skin.
- **`usePersonArtStatus(media)`**: whether one player can have a poster
  cut-out (`'working' | 'ok' | 'none'`), the single-player twin of
  `usePairArtStatus`.

## [0.34.1]

### Changed

- **Orbit block labels**, as agreed for the Compare page:
  - A pair's rows stand alone, with no "Roles" or "Areas" headings: "Both:",
    "Mbappé:", "Haaland:", then one quiet gap, then "Similar:" and
    "Different:", all on one label column.
  - The single orbit's three closest show as names with clubs, with no
    heading (the list keeps "Closest to Kylian Mbappé" as its accessible
    name).
  - The strip's "Compare with" dropdown starts on the player the orbit is
    centred on now (the first-named, or whoever a swap centred).
    `SimilarityOrbitCombined`'s `renderActions` gets that player as a third
    argument.

## [0.34.0]

### Added: one orbit for a pair in one pool

- **`SimilarityOrbitCombined`** (`@breakingthelines/viz/stats`): two
  players in the same pool drawn as one orbit.
  - It is centred on the first-named player (red). The second is his dot at
    his rank, with his face on a stronger stem and the disc lit to his
    radius. Crayon loops sit on both faces.
  - A tap on the second player's face, or the quiet name switch under the
    orbit ("Mbappé · Haaland"), re-centres it on him (white). The swap is a
    short morph, instant under reduced motion. Again swaps back.
  - The accessible name gives both directions: "Haaland is Mbappé's 85th
    closest of the 157 other strikers. Mbappé is Haaland's 67th closest."
  - Off (`interactive={false}`, Save image) it draws the first-named
    player's orbit only, with no switch or strip.
- `combinedOrbitLabel`. Opt-in additions to the shared field and strip:
  `onFace`, `loops`, `stemWeight` and `OrbitDetailStrip.quietPlaces`.
  `SimilarityOrbit` and `SimilarityOrbitPair` are unchanged.

### Changed: the Orbit block

- A pair in one pool draws with `SimilarityOrbitCombined`. A pair across two
  pools keeps `SimilarityOrbitPair` with its pool captions.
- No scope line.
- Beside the orbit: the verdict, then Roles ("Both:", "<Mbappé>:",
  "<Haaland>:", no "Only") and Areas ("Similar:", "Different:"). Each group
  has one quiet heading and one label column, with no ruled rows.
- The single orbit names its three closest beside it ("Closest to Mbappé":
  name, club).
- Strip actions: "Player page", then "Compare with [Mbappé ▾] Show" (the
  Stats tab's menu select and bordered button), or a plain "Compare with
  Mbappé" when there is one choice.

## [0.33.1]

### Changed

- **`player-similarity-orbit` is labelled "Orbit"** in the registry, so the
  palette, the picker and every host name it that way. The type id and data
  are unchanged.
- **A pair across two pools** (a striker v an attacking midfielder): the
  block maps `outside_pool` to `OrbitMember.outsidePool` and each orbit's
  pool to `OrbitData.poolLabel`, so the shared orbit (0.33.0) leaves the
  outsider out of counts and places and captions the two pools. The scope
  line then reads "Top five leagues, 2026/27". `game_block_pb.ts` synced
  from protos 0.229.0.

## [0.33.0]

### Added: orbits across two pools

- `OrbitMember.outsidePool`: the pair's other player when he is not in the
  orbit's pool (a striker v an attacking midfielder, or a league outside the
  top five). He keeps his dot and face, and is left out of the pool's size
  ("the 157 other strikers"), of everyone else's place and of the nearest
  three. His label reads "Martin Ødegaard, from outside this pool, would be
  43rd closest of the 157 other strikers to Erling Haaland" and his strip
  line "43rd closest to Haaland among strikers". Never "joint": his rank
  leaves him out of the count, so it cannot say whether a pool member shares
  his score.
- `OrbitData.poolLabel`: the pool's caption. `SimilarityOrbitPair` shows one
  under each orbit when both have one and they differ, and none otherwise.
- `poolSize` is exported.

## [0.32.2]

### Changed

- **Similarity orbit pair:** the family line ("Alike in … · Differ on …")
  becomes two rows under "Both / Only <surname>", in the same form:
  "Similar: Shooting" and "Different: Dribbling, Creating". Each row shows
  only when it names a family.
- **Pair verdict** reads "Very similar profiles", "Similar profiles",
  "Different profiles" or "Very different profiles" (`orbitVerdict`), stored
  blocks included, so it never reads as a row.
- **Detail strip** (`OrbitDetailStrip` `name`, `club`, `lines`; `placeLines`):
  his name, his club on its own quieter line, one line per place ("Closest
  to Mbappé", "3rd closest to Haaland"), then the links with spacing and no
  separators. The block's links read "Player page" and "Compare with
  <surname>". The region keeps "Name, Club" as its accessible name.

## [0.32.1]

### Fixed

- The orbits' drift runs only on the layout on screen. A pair renders one
  layout per breakpoint and hides the other, and both were animating (644
  animations on a Compare page instead of about 320). A resize re-runs it
  for the layout that is then shown.

## [0.32.0]

### Added: similarity orbit game block

- **`player-similarity-orbit`** (Player › Similarity orbit, protos 0.227.0):
  one player's orbit ("who is he like?"), or, when the spec names a
  comparison, both players' orbits side by side with the Compare page's
  verdict, "Both / Only" archetype rows and "Alike in · Differ on" line.
  Drawn with the shared `SimilarityOrbit` and `SimilarityOrbitPair`; no text
  on the orbit. The context line is the pool and season ("Strikers, top five
  leagues, 2026/27").
- Interactive in an article and in chat (drift, names on hover, a tap opens
  the strip with "Player page" and "vs <surname>" links to the comparison
  page); still in a picker tile and in a saved image.
- `toOrbitData`, `orbitContext`, and the link helpers `playerPagePath`,
  `playerComparePath`, `playerRouteId`, `identitySlug` and `orbitSurname`
  (platform's route and slug rules).
- Types: `PlayerSimilarityOrbitDataJson`, `GameBlockOrbitJson`,
  `GameBlockOrbitMemberJson`, `GameBlockArchetypeRowJson`;
  `game_block_pb.ts` synced from protos 0.227.0.
- `BlockLayout.capturing`: true while Save image captures a block, so a
  block with motion or taps draws its still picture for the file.

## [0.31.0]

### Added: similarity orbits

- **`SimilarityOrbit`** (one player) and **`SimilarityOrbitPair`** (two side
  by side, each the other's compared player) in `@breakingthelines/viz/stats`:
  the anchor's headshot at the centre and his position group as a golden-angle
  sunflower of dots, rank as the radius. Faces sit on stems from their own
  dots (the nearest three; in a pair the compared player in his colour, the
  disc inside his radius lit), nudged out along the stem when they would
  overlap. No text on the field.
- Interactions behind `interactive` (default on): names on hover and focus,
  tap or Enter to select (lit disc, a face on a stem, the dot ringed in both
  orbits of a pair) and open `OrbitDetailStrip` with the caller's actions
  (`renderActions`); arrows move through the dots by rank; Escape, the same
  dot, the close control or a tap outside closes. Ambient drift (Web
  Animations, seeded per player id, under a seventh of the dot spacing) is
  off under reduced motion and with `motion={false}`, and pauses off screen
  and during any interaction.
- Plain data (`OrbitData`: anchor, plural, members closest first with
  `rank`, `name`, `club`, `url`, `imageUrl`), so game-service's
  `SimilarityOrbit` and the game block's `GameBlockOrbit` both map onto it.
  Ties are equal ranks: the accessible labels read "joint", the strip reads
  the plain position in the members' order. The geometry, labels and drift are
  exported from `similarity-orbit-model.ts`.

## [0.30.0]

### Added: comparison views

- **`player-comparison` views** (`options.view`): `wheel` (default, one
  wheel with the second player as outlines), `differ` (the annotated look on
  the widest gap in each family, the crayon ringing the widest), `bars` (the
  Stats tab's side by side bars on the eight widest gaps), `strip` (three
  stats across), `two_wheels` (each player on his own wheel) and `duel` (the
  poster with both cut-outs and three figures). `scales` and `rows` stay.
  `comparisonView`, `widestGaps` and `COMPARISON_VIEWS` are exported.
- **Pair poster.** `BlockMedia.pairPersonId` with `personId` draws two
  players' cut-outs facing each other (`pickPairArt`, `usePairArtStatus`).
  The duel needs both pictures; without them a comparison draws its wheel.
- **`PercentileWheel.tone`**: `comparison` ramps the wedges to white, for a
  second player's wheel.
- **`ComparisonBarsRow.left.display` / `right.display`** draw a node (a
  gated cell) in place of the formatted value.

### Changed

- A comparison's context line is the scope its figures cover ("Bundesliga
  2026/27", "All competitions 2026/27"), not the two clubs.
- The default comparison view is the wheel. Stored blocks with no view now
  draw the wheel; pass `view: 'scales'` for the old rows with a hero.

### Fixed

- A comparison asked for as a poster drew the first player's headshot where
  a crest goes and left the second player out. It now draws the duel, or
  the wheel when either player has no picture, and never a crest.

## [0.29.1]

### Fixed: `SeasonTrend` keeps "not ranked" without ordinals

- With `ordinals={false}`, a season with a value but no ranking still reads
  "1.84 per 90, not ranked" in its tooltip and the hidden table; only the
  percentile ordinal is dropped.

## [0.29.0]

### Added: `ordinals` on the percentile charts

- **`PercentileRows`**, **`ComparisonBars`** and **`SeasonTrend`** take
  `ordinals` (default `true`). `false` drops the percentile ordinal ("90th"):
  rows keep the value and the bar, the side by side keeps the values and the
  bars, and a season point reads its value alone ("0.83 per 90").

## [0.28.1]

### Fixed: `StyleMap` edge tick labels

- The x tick labels at the plot's left and right edges anchor inward
  (`tickAnchor`), so "70%" is no longer clipped at phone width.

## [0.28.0]

### Added: `StyleMap`

- **`StyleMap`** draws teams as crests on two axes for one league season
  (the league style map: possession against PPDA). The league mean of each
  axis is a dotted line; `invertY` puts lower values at the top. Crests that
  overlap are nudged apart (`nudgeStyleMap`) and kept inside the plot. The
  chart measures its container, so crests and type keep their size from
  phone to desktop; a crest with `href` links to the team.

## [0.27.0]

### Added: club context in the form chart

- **`FormChartMatch.team`** names the club the player played each match for.
  When the visible window spans more than one club, a thin divider sits
  between the bars where the club changes and each club's short name sits
  small and muted over its run of bars. A window at one club draws nothing
  extra. Each bar's accessible name adds "for <club>".
- **Opens on the current club.** When the newest ten cross a change of club
  and the latest club has at least `latestClubMinimum` (default 5) matches,
  the chart opens on those alone. "Earlier matches" widens to the full window
  with the divider, then pages back as before. Below the minimum it opens on
  the last ten with the divider.

### Fixed: rating read twice in a bar's link text

- A bar's link held both its title ("..., rating 6.7") and the rating numeral,
  so its text read "rating 6.76.7". The numerals now sit outside the link,
  and the whole column is the pointer target.

## [0.26.1]

### Added: the drawn look, for hosts

- **`GameBlockView` `onLookDrawn`** is called with the look the block draws,
  on mount and when it changes. A poster with no usable headshot or crest
  draws as editorial, so an editor can say the chosen look fell back without
  reading `data-game-block-look`.

### Added: a comparison of season totals

- **Player › Comparison** of two players the cards cannot rank together
  (different leagues or position groups) arrives as season totals and per 90,
  all competitions of the same season, with no percentiles: families
  `season_totals` and `per_90`, schema 2. It draws as two plain tables with
  minutes on top, and the hero is the highlighted total beside the second
  player's.
- **`SUPPORTED_DATA_VERSION`** is 2. Builds before this one show "Update to
  see this block" for a totals comparison.

## [0.26.0]

### Fixed: poster with no photo for most players

- **Poster look** showed no photo for players such as Kylian Mbappé because
  the block's subject card carries no headshot for most players (game-service
  leaves `imageUrl` empty; the platform draws headshots from the entity asset
  chain by id). The poster now builds the addresses from the player's id when
  the block has none.
- **Pre-rendered halftone first.** The poster reads
  `resolved/player-halftone/<id>` from the media CDN, drawn by
  content-service's player-cutouts job from an ML cut-out. Then it falls back
  to the halftone computed in the browser from the headshot, then the crest,
  then the editorial look. A skin with its own halftone inks skips the
  pre-rendered image.
- **Sharper in-browser halftone.** It is drawn at the device pixels the
  cut-out occupies (918 px for a phone at 3x) instead of a 600 px canvas the
  browser stretched, with the same number of dots.
- **Relative CDN keys** (`media/...`) in block images resolve on the media
  base, not the page's origin.
- New: `GameBlockAssetsProvider` (`mediaBase`, default
  `https://cdn.breakingthelines.app/media`), `BlockMedia.personId`,
  `playerHalftoneUrl`, `playerHeadshotUrl`, `resolveMediaSrc`.

## [0.25.3]

### Fixed: poster with no usable headshot

- **Poster look** drew bare colour wedges and the hero number when the
  headshot was missing or could not be cut out and no crest was drawn. It now
  falls back in order: the halftone cut-out of the headshot, then the crest,
  large and flat in the cut-out position, then the editorial look when there is
  no crest or it does not load.
- **`data-game-block-look`** names the look drawn. A poster drawn as editorial
  also carries `data-game-block-look-fallback="poster"`.
- Season totals stories for a poster with only a crest, with no image and with
  images that fail to load.

## [0.25.2]

### Fixed: fan grades with few votes

- **`MatchFanGradesBlock`** drew a side header (team, formation) with nothing
  under it when no reader had graded any of that side's players. A side with
  no graded player is now left out, and `FanGradeSides` skips such a side too.
- **Counts read singular for one**: "1 vote", not "1 votes". A new
  `countLabel` helper words every labelled count in the blocks: fan grades and
  player of the match votes, predictions readers, league strength leagues,
  career goals and assists, season totals apps and minutes, squad players,
  manager record games, and the pass network, pass sonar and press map
  labels.

## [0.25.1]

### Fixed: fan grades read on BTL's 1 to 6 scale, lower better

- **`MatchFanGradesBlock` and `MatchPlayerOfTheMatchBlock`** drew grades as
  0 to 10, higher better (the scale filled to grade times ten, the hero was the
  highest grade). BTL fan grades run 1 (best) to 6 (worst), and game-service
  passes them through as cast. The scale now fills to 100 at 1 and empties at
  6, the best (lowest) grade is the hero with the red rule, lists sort best
  first, and the team average tick sits on the same scale. Figures show the real
  grade; the scale's accessible label reads "Grade 1.3 of 6, 1 is best" instead
  of "87 out of 100".
- **`BlockScale`** takes an optional `label` for its accessible name when the
  drawn value is not itself out of 100.
- Example fixtures for both blocks now use grades on the 1 to 6 scale.

### Added: team, league and match parts exported

- `@breakingthelines/viz/game-blocks` now exports the team, league and match
  parts under `parts/` (for example `StandingsTable`, `FixtureList`,
  `TeamFormRows`, `TransferRows`, `MatchStatRows`, `TimelineRows`,
  `FanGradeSides`, `PlayerOfTheMatchScale`), the shared `BlockGrid`,
  `SectionLabel`, `ScaleCell`, `SplitBar`, `ResultStrip` and `RefName`, and the
  grade helpers `gradeToScale`, `gradeScaleLabel`, `GRADE_BEST` and
  `GRADE_WORST`.

## [0.25.0]

### Added: player game blocks

- **Every Player › block except the wheel** under `src/game-blocks/player/`,
  registered in `PLAYER_BLOCKS`: Season totals, Form, Comparison, Career,
  Match log, Archetypes, Season trend, Similar players, Transfers, Honours,
  Absences and Details. Each draws in the three looks through `BlockFrame`,
  titled by the subject, with short labels only and no default prose. Paid
  figures are `GatedValue` cells, drawn as the viewer's cells say; nothing
  hardcodes which cells lock.
- **Player parts** under `src/game-blocks/parts/`, for blocks and the player
  page: `PlayerScaleRows` and `PlayerScaleKey` (0 to 100 scales with a
  comparator ring), `PlayerFormBars` (match ratings against the season
  average) and `PlayerTrendChart` (percentiles by season).
- **Player data JSON types** (`player/data.ts`), pinned to protos 0.209.0 by
  `player/data.pin.test.ts`.
- **Example fixtures** for each player type (`fixtures/player-*.example.json`,
  `fixtures/player.ts`). Example figures only.

### Added: team, manager, league and match game blocks

- **Team ›** Season totals, Form, Goal timing, Squad, Out and doubtful,
  Transfers, Honours and Manager record (`TEAM_BLOCKS`); **League ›** Table,
  Team stats, Leaders, Player rankings, Fixtures, Bracket and League strength
  (`LEAGUE_BLOCKS`); **Match ›** Match stats, Result, Timeline, Fan grades,
  Player of the match, Predictions and Missing players (`MATCH_BLOCKS`). Each
  draws in the three looks through `BlockFrame`, titled by the subject
  ("Arsenal", "Premier League", "Arsenal v Liverpool"), short labels only.
  One visual language: the subject as the red fill or rule, the comparator as
  the outlined ring or bar, the median as a tick. Player rankings and League
  strength read every paid value from the row's cell keys, so a free reader
  sees exactly the cells the snapshot locks.
- **Parts** under `src/game-blocks/parts/` (`team-*`, `league-*`, `match-*`),
  redrawn on the skin from the platform entity page visuals: `BlockGrid` (one
  grid per table, subject row, no zebra rows), `TeamSeasonStatRows`,
  `TeamFormRows`, `ResultStrip`, `GoalTimingChart`, `SquadList`,
  `AbsenceRows`, `TransferWindow`, `HonourRows`, `TenureRows`,
  `StandingsTable`, `TeamStatsTable`, `LeaderRows`, `RankingRows`,
  `FixtureList`, `KnockoutBracket` (stacked at phone width, never a
  scroller), `StrengthRows`, `MatchStatRows`, `ScorerColumns`,
  `TimelineRows`, `GradePitch`, `GradeList` and `PredictionRows`.
- **Data JSON types** per submenu (`team/types.ts`, `league/types.ts`,
  `match/types.ts`), pinned to protos 0.209.0 by
  `parts/team-league-match.pin.test.ts`; shared shapes reuse `player/data.ts`.
- **Example fixtures** for each type (`fixtures/{team,league,match}-*` and
  `manager-record.example.json`, `fixtures/team-league-match.ts`). Example
  figures only.

### Added: game blocks, the skin and the percentile wheel

- **`@breakingthelines/viz/game-blocks`**, a new subpath for the round 4
  game blocks. Hosts lazy-load it.
- **The block skin** (`src/game-blocks/skin/`), the only place a block makes
  a visual decision. `BlockFrame` draws a block in the author's look:
  `editorial` (the default: Le Monde run-in name, the figure on the words'
  baseline, no rule or box), `poster` (flat colour wedges, the hero number in
  Helvetica Neue condensed across the diagonal, a halftone cut-out of the
  headshot computed in the browser, falling back to the crest or the number
  alone) and `annotated` (plain Inter data with at most two seeded crayon
  marks anchored to the highlighted stat). Every look ends in the BTL mark
  and wordmark bottom left; a provider mark appears only where a licence
  requires one (Hudl StatsBomb). Save image is a hover or focus action that
  captures the block on the skin surface, logo included. Primitives:
  `BlockFigure`, `BlockBaseline`, `BlockRows`, `BlockScale`, `GatedValue`,
  `LockedRule`. Tokens live in `BlockSkinTokens` and the `--btl-block-*`
  custom properties; `GameBlockSkinProvider` overrides them.
- **`GameBlockValuesProvider`**, `GameBlockScope`, `useGatedCell` and
  `useBlockLocked`: gated cells resolve per viewer. Every snapshot on a page
  is read in one batched `fetchValues` call after hydration; server rendering
  shows pending rules and no locked note; an anonymous reader sees locked
  cells at once with no call.
- **`GAME_BLOCK_REGISTRY`** for all 35 block types (id, proto enum, data key,
  label, submenu, keywords, subject kinds, editor node), `GameBlockView`
  (renders any stored block, "Update to see this block" for an unknown type
  or a newer data version), `toGameBlockConfig` (protos `GameBlock` JSON to
  the stored `GameBlockConfig`, gated values never copied) and
  `gatedValuesFromJson`.
- **Player › Percentile wheel**, the reference block: the highlighted
  metric's per 90 figure as the hero, or its public percentile when the
  figure is locked; the median and a terse comparison group ("vs 41 Premier
  League wingers") as short labels; views `wheel`, `wheel_rows` and `rows`.
- `BtlWordmark` and `ProviderMark` are exported from the panel footer module
  for reuse.

### Changed

- The protos 0.209.0 generated code for `game_block.proto` and its imports
  (`profile`, `context`, `common`) is synced into `src/generated`, for the
  type pin test and the `toGameBlockConfig` round trip. Tests only; nothing
  in the published entries imports it.
- `@breakingthelines/design-system` >=0.107.0 is an optional peer, for game
  blocks that embed design-system parts.

## [0.24.0]

### Added: blocks are control surfaces

- **`MinuteRange`** (`@breakingthelines/viz/football/primitives`): a
  controlled two-thumb minute range with `value`, `onChange`, `onCommit`,
  `min`/`max` (0-90 or 0-120), `step`, `pageStep`, `minGap` and optional
  `marks` (goals, cards). Built on two native range inputs labelled "From
  minute" and "To minute". Arrows step one minute, Page Up/Down five,
  Home/End jump to the limit, and clicking the track moves the nearer thumb.
  Visible focus ring, 2px/4px radii, 24px thumbs on a 44px row under
  `pointer: coarse`, and no motion beyond a 140ms ease-out thumb press,
  which `prefers-reduced-motion` turns off.
- **`subject` on every selection report.** Every selectable block's
  `onSelectionChange` payload keeps its own fields and adds
  `subject: { playerId, playerName, team }`, resolved by the block to the
  player and team it shows. `team` is a display name ("France"), not
  `'home'`/`'away'`, and `null` while ShotMap shows both sides.
  `SelectionSubject`, `SelectionChange<T>` and `MinuteWindow` are exported
  from `@breakingthelines/viz/football/blocks`.
- **`window={{ from, to }}`** on the blocks whose items carry a minute:
  `ShotMap`, `XgMomentum`, `GoalSequence` and `Moment360`. The block filters
  itself (inclusive at both ends). `XgMomentum` keeps the full-match axis and
  shades outside the window; `GoalSequence` and `Moment360` show the first
  item in the window and keep their frame with a "No goals between 60' and
  90'" line when nothing is in it. `ShotMap` shots take an optional
  `playerId`, reported as `subject.playerId`.

### Fixed: `onSelectionChange` reported changes twice, and during render

- It never fired on mount or for `initialSelection`; that is now covered by
  a test across all ten selectable blocks, under StrictMode.
- It did fire from inside React's state updater. Picking a team's "Whole
  team" row or a player in the team-aware selector (HeatMap, LineBreaking,
  Progression, PassNetwork, PassSonar) reported twice, first with an
  intermediate selection that never rendered (the new side still paired with
  the old player). Re-picking the current option reported again. StrictMode
  doubled every report. A host that set its own state in the handler got
  React's "Cannot update a component while rendering a different component"
  warning.
- Reports now go out after commit: once per change, with the selection the
  block renders, and nothing for a no-op.

## [0.23.1]

### Fixed: a cleaner focus state on `PercentileWheel`

- Hover, tap and keyboard focus used to read as a hard size jump: nothing
  on the focused wedge itself changed, but the comparison outline (always
  `stroke-width:2`, ramping toward white) snapped from 22% opacity to
  fully visible on top of it, while every other wedge dropped to 22%
  opacity in one step. Against a full-strength subject wedge (the ramp
  reaches BTL red at the 90th percentile) this read as a thick white ring
  clashing with a bright red fill and a crude jump everywhere else.
- Unfocused wedges, their labels and the comparison outline now dim to
  40-50% instead of 22%, so the wheel still reads as one shape.
- The focused wedge gets its own thin, soft edge
  (`rgba(255,255,255,0.4)`, 1 unit) instead of borrowing the comparison
  outline's weight. The comparison outline itself thins and softens
  slightly when it sits on the focused wedge (`stroke-width` 1.5 to 1,
  `stroke-opacity` .9 to .8), so the two stay legible without clashing.
- All of the above transitions over 140ms (was 180ms), inside the
  120-160ms band, and the wedge's own path is never touched by focus, so
  there is no layout shift. `prefers-reduced-motion` now also turns off
  the dim and label transitions, not just the grow-in and comparison
  animations.
- The keyboard focus ring (`:focus-visible`) is slightly softer
  (`rgba(255,255,255,0.55)`, 3px offset, 6px radius) to match.

## [0.23.0]

### Added: a link and title on a shared image

`useImageSave`'s `save()` takes `share: { title?, text?, url? }`, and
`useSocialFrameExport(fileName, { share })` passes it through. The touch
overlay's Share sends the image with that link and title. When the browser's
`canShare` refuses a file with a link, the image goes alone. A share target
that drops the file or the link after the sheet opens cannot be detected
here. Callers that pass nothing share exactly as before.

## [0.22.1]

### Fixed: in-wedge percentile numbers too big on phones

- 0.22.0's curved labels fit the wheel's view box to the label rings instead
  of the old fixed 720-unit frame, shrinking it to about 497 units on a
  phone. The phone's rendered wheel width did not change, so the narrow
  tip's fixed 22 user units, unchanged since the 0.20.0 size cut, started
  drawing about 1.45x bigger there (about 9.7 px before, about 14 px after,
  nearly 1.5x the curved label beside it).
- The narrow (`<=760px`, or `labels="short"`) in-wedge number is now 15.5
  user units, recalibrated to the new view box: about 9.6 px on a 390 px
  phone, a touch under the pre-0.22.0 size and still clearly above the
  curved label's own ~9.5 px there. The desktop size (11, the `tipSize`
  prop's default) is unchanged: desktop always renders the wheel at its
  view box's native size, so it never saw this regression.

## [0.22.0]

### Changed: curved wheel labels with family arcs on `PercentileWheel`

- Each metric label follows the arc outside its wedge, centred on it. Labels
  in the bottom half run the other way so they read left to right. They
  replace both horizontal label sets (the desktop long labels and the phone
  short labels).
- A thin arc per family (Shooting, Creating, Passing, Carrying, Defending,
  the metrics' `group`) runs outside the labels and carries the family name.
- Labels use plain words: Goals, Shots, On target, Assists, Key passes,
  Passes, Accuracy, Dribbles, Success, Fouled, Tackles, Interceptions,
  Duels, Win rate. Under its family a rate reads as a noun ("Accuracy"
  under Passing). A key with no word uses its `shortLabel`.
- Label sizes are set so neighbours never touch: 12.5 px on desktop and
  about 9.5 px on a 390 px phone. Each pair keeps at least 0.5 em clear,
  measured conservatively; "Tackles" and "Interceptions", the tightest pair,
  draw about 0.8 em apart on a phone. Family names are about 9.2 px on a
  phone and 11.5 px on desktop. A crowded wheel (the 22-metric event board) swaps a clashing
  label to its `shortLabel`, then shrinks all labels together.
- The view box is a square fitted to the rings (about 497 units, was
  720 x 488), so the wheel draws larger on phones: a 316 px column now
  scales it by 0.64, up from 0.44. On the web the wheel is at most its view
  box wide, so desktop sizes are pixels. The social variant still fills its
  column.
- When two neighbouring percentile numbers would touch, both move out to one
  shared radius, clear of the hub; one pushed past its wedge tip gets the
  halo.
- `labels` keeps its values: `long` draws the desktop sizes, `short` the
  phone sizes, `auto` both, switched by CSS at 760 px. The phone percentile
  numbers are their own elements now, not a CSS font-size override.

## [0.21.1]

### Fixed: a bare age reads like a season

- `SimilarList`'s context line now renders an age as "age 24", not a bare
  number. Next to a player, a bare "24" reads like a season (24/25). Entity
  search already uses this wording (`hitSecondaryLabel`).

## [0.21.0]

### Changed: the Seasons chart is a percentile trend (breaking)

- New `SeasonTrend` replaces `SeasonLines`. One row per metric, seasons
  oldest to newest on x, the season's percentile in its ranked-against group
  (0 to 100) on y, so every metric reads on the same scale. Points take the
  wheel's ramp and carry their value as the label; the percentile ordinal is
  in the hover tooltip and the hidden table. A season with a value but no
  ranking draws hollow under the scale and breaks the line. `renderLabel`
  lets the host draw a row's name as a control (the profile's metric
  dropdown).
- It fits its container. Up to `visibleSeasons` (default 5) share the
  width; more scroll inside the chart, opening on the newest, with the row
  names and the 0 / 50 / 100 scale pinned. Captions wrap, nothing clips.
- Removed: `SeasonLines` and its `SeasonLinesProps`, `SeasonLinesSeason`
  and `SeasonLinesSeries` types.

### Changed: no underlined links in the profile lists

- `LeagueLadder` and `SimilarList` links are no longer underlined. They turn
  BTL red on hover and focus (`--color-red-100` when the host defines it),
  as the form chart's labels do.

## [0.20.0]

### Changed: smaller in-wedge percentile numbers on `PercentileWheel`

- The percentile number drawn inside each wedge is smaller: 11 (down from
  13, about 15% smaller) at the wheel's full (desktop/`web`) width. Weight
  stays 700.
- New `tipSize` prop (default 11) lets a caller tune the number's size.
  The narrow-screen size (`labels="short"`, or `auto` at 760 px and below)
  scales with it but never drops under 22, the shipped value: at the
  Stats tab's narrowest wheel (390 px phone width, a ~316 px rendered
  wheel) 22 already measures the smallest legible size, so a caller
  cannot shrink the narrow number past that floor.

## [0.19.0]

### Changed: form chart labels, no wordmark behind the profile charts

- `FormChart` draws the opponent and result under each bar as HTML in the
  bar's own column, not as svg text, so ten names no longer run into each
  other. A wide chart shows `opponent.shortLabel` (new, optional) or the
  full name cut with an ellipsis, then "W 3-2, A". Under 36rem the chart
  shows the crest from `opponent.crestSources` (new, optional, tried in
  order) and the score; with no crest, or when every address fails, a
  three-letter mark (`formOpponentCode`, new). The full name stays in the
  tooltip and the accessible name.
- The opponent name is no longer underlined. A linked label turns BTL red
  on hover and focus. Each match has one link, on its label; the bar keeps
  its link for the pointer only, and the chart's svg is always
  `role="img"`.
- `FormChart` and `SeasonLines` no longer draw `ChartWatermark` behind the
  data. `ChartWatermark` itself still ships from `./brand`.
- New exports: the `FormChartOpponent` type and `formOpponentCode`.

## [0.17.0]

### Added: `./stats` subpath (the full player-profile stat chart set)

`@breakingthelines/viz/stats` ships all eight player-profile stat charts
(spec §4.1, `profile-spec.md`), pixel-matched to the approved mocks
(`scratchpad/prof/`):

- **`PercentileWheel`**: one wedge per metric on the rating wheel, length
  and colour set by the metric's percentile against the shared colour ramp,
  on a faint full-length track with a dashed median ring and the BTL mark at
  centre. A comparison player draws as an outline wedge ramping toward
  white. Pending and locked event metrics draw as dashed outlines with no
  number. `focusKeys` dims every wedge but the ones an archetype calls out;
  a `social` variant renders the static export card (mock:
  `scratchpad/prof/wheel2.py:wheel`).
- **`ComparisonBars`** ("Side by side"): mirrored bars ramping to full BTL
  red for the subject and full white for the compared player, grouped, each
  row's stronger value highlighted, a fixed median tick, names carrying a
  season label when the caller passes one.
- **`PercentileRows`**: the per-90 table rows, value, ramp bar, median
  tick, ordinal, with `pending`/`locked` event-only rows rendered dashed and
  muted, no number, and the muted "Event data" state label.
- **`ArchetypeList`**: held archetypes bright, the rest muted, sorted by
  percentile with event-only rows always last. Click selects and pins,
  click again deselects, Enter/Space act the same, hover previews through
  `onHover`, all gated on `onToggle` being passed: a row with no toggle
  handler, such as a read-only `compact` placement, is never tabbable or
  hoverable.
- **`SimilarList`**: quick picks reading "N% similar", the one being
  compared against reading "On the wheel". As compare buttons the name
  never links; as a plain list it does.
- **`FormChart`**: the Overview form strip, rating bars on the rating ramp
  (`ratingColour`), goal/assist marks, opponent and result rows, paging
  earlier/later through the loaded matches in steps of 5 (default window
  10), a date range and window stats (average rating, goals, assists,
  minutes) computed from whatever is currently visible. Paging past the
  oldest loaded match calls `onOlder` instead of running out of data, so a
  host can keep fetching further back across seasons (mock:
  `prof/page2.py:form_chart` and its JS at `page2.py:365-384`).
- **`SeasonLines`**: per-90 output by season as one or more lines, each
  point labelled, season labels carrying a club-and-minutes caption. A
  `null` value breaks a series' line for that season rather than
  interpolating across the gap or drawing a zero (2023/2024 pass accuracy
  and similar rates are frequently absent, spec §1.5). Generalised beyond
  the mock's fixed two-series, fixed-`ymax` chart (`prof/build.py:seasons_chart`)
  so the entity-agnostic compare engine's later team/manager templates (spec
  §3.6) can reuse it.
- **`LeagueLadder`**: the league-strength ladder in "Next move", index
  bars with the subject's own league picked out in red and bold (mock:
  `prof/nextmove.py:ladder`). Takes an optional `renderName` render prop so
  a host can route a league's name through its own link component (e.g. a
  router `Link`) instead of a plain anchor, on top of the plain `href` every
  other chart in this subpath uses.

`FormChart` and `SeasonLines` render a faint `ChartWatermark` behind their
data per spec §4.4; copy follows `btl-copy-register` (no hint lines, no em
dashes, no mono fonts). Both render bare by default: a `framed` prop opts
into the card-style border, so a host panel that already supplies its own
card chrome does not get a card inside a card. `FormChart`'s bars switch the
chart's `<svg>` from `role="img"` to `role="group"` whenever any bar links,
so a keyboard user's focus lands on an accessible name (date, result,
rating, G/A), not a presentational image's single label; `SeasonLines`
carries the same values as a visually hidden table, and both take an
`ariaLabel` override. The subject's red is `#eb0000` for fills, strokes and
bars throughout the subpath; red text (`SeasonLines`'s per-point value
label) uses the brighter `#ff3b3b` instead, since `#eb0000` on the dark
panel background fails colour contrast.

Every block in this subpath shares one set of plain-data types
(`StatMetric`, `MetricState`, `EntityLink`, `src/stats/stat-metric.ts`) and
formatting helpers (`ordinal`, `formatMetricValue`, `formatPercentile`,
`src/stats/format.ts`) so a host adapts its RPC response once rather than
once per chart.

### Added (PF-V1): `./brand` subpath (mark, wordmark, percentile ramp, `SocialFrame`)

`@breakingthelines/viz/brand`: `BtlMark`, `Wordmark`, `ChartWatermark`,
`PanelSignature` (pure SVG, so they compose inside an SVG chart: the player
profile wheel's centre mark, a watermark painted behind a chart's data), the
percentile colour ramp `ramp(p, target)` (muted grey up to full BTL red at
the 90th percentile for the subject, full white for a comparison player,
geometry taken verbatim from the approved player-profile mock,
`scratchpad/prof/wheel2.py`), and `SocialFrame` / `useSocialFrameExport`, the
shared 1080x1350 social-card shell every profile panel will export through,
built on the existing `useImageSave`.

## [0.16.1]

### Fixed: crests and Line breaking hover headshots load in any cache order

`Crest` and the Line breaking hover avatar set `crossOrigin="anonymous"`. The
same CDN URLs are also loaded plainly: by `SvgHeadshot`, the Pass Sonar
focus-card crest, and hosts' own lineup and match-stats blocks. The CDN sends
`Access-Control-Allow-Origin` only when a request carries `Origin`, and its
plain response is cacheable for 4h with no `Vary: Origin`. After a plain load,
the CORS load was served the cached plain copy and blocked, so the crest or
headshot never rendered. On origins missing from the CDN's CORS allowlist
(admin, localhost, Storybook) it failed on every load.

Both are plain `<img>` elements now. Save as image is unaffected:
`captureElementToPng` never reads pixels from a live element. html-to-image
fetches every image again with `{ mode: 'cors', cache: 'no-cache' }`, which
revalidates with the CDN and gets the CORS headers.

No API change.

**Guards.** `src/football/lib/remote-images.test.ts` fails if `Crest` or the
hover avatar renders `crossorigin` again. `src/utils/crest-capture.stories.tsx`
reproduces the collision in Chromium against a fixture origin that answers like
the CDN (`cdnFixture` in `vite.config.ts`, dev server only). It checks that the
on-screen crest loads after a plain load of the same URL, and that the crest's
pixels reach the exported PNG.

**Internal.** The hover avatar moved from `line-breaking.tsx` to
`src/football/lib/passer-avatar.tsx` so the test can render it. It is not
exported from the package.

## [0.16.0]

### Changed (breaking): the football types follow the current proto contract

viz's vendored `btl.game.v1.types.football` code had been frozen since January,
five months behind the contract. protos `0d440a4` (2026-05-08) redesigned the
package: `EventType` became `FootballActionType`, `MatchEvent` became
`FootballActionPayload`, its `event_data` oneof became `action_data`, and
`Team`, `Player`, `NormalizedMatchData` and `DataSource` were removed with no
in-package successor. The automated sync PR had been red since 2026-09-04
because the regenerated file no longer exported the names viz imported
(viz#77). This release moves viz onto the contract as it stands.

**Removed.** `EventType`, `MatchEvent`, `NormalizedMatchData`, and their
`*Schema` counterparts — all deleted upstream. `NormalizedMatchDataSchema`,
`MatchEventSchema`, `TeamSchema`, `PlayerSchema`, `DataSourceSchema` and
`PitchCoordinatesSchema` go with them. Nothing in viz consumed
`NormalizedMatchData` or `DataSource`, and `eventTypeName` had no importer
outside this repo, so no deprecated aliases are shipped: a name that resolved to
a deleted enum would be worse than its absence.

**Renamed.**

| 0.15.0                       | 0.16.0                  |
| ---------------------------- | ----------------------- |
| `EventType`                  | `FootballActionType`    |
| `MatchEvent` (proto message) | `FootballActionPayload` |
| `event.eventData`            | `action.actionData`     |
| `eventTypeName`              | `actionTypeName`        |
| `DataSource` (attribution)   | `DataProvider`          |

`FootballActionType` keeps values 0-5 byte-identical to `EventType` and adds
nine members (card, duel, goalkeeper, clearance, substitution, foul_committed,
take_on, recovery, pressure). `actionTypeName` names all fifteen. The
`actionData` oneof keeps the five original case names — `shot`, `pass`,
`tackle`, `carry`, `interception` — and adds nine more, so `isShot`, `isPass`,
`isTackle`, `isCarry` and `isInterception` narrow exactly as before, only on the
new field. They are generic now, so they narrow a `MatchAction` and a bare
`FootballActionPayload` alike.

**`Team`, `Player` and `PitchCoordinates` are viz's own types now, not proto
messages.** The first two were deleted upstream; the third still exists, but as
a `Message<…>` it forced a `$typeName` brand onto every coordinate literal a
host writes. All three are plain structural interfaces here, shaped to what the
components actually read:

```typescript
interface PitchCoordinates { x: number; y: number }
interface Team   { id: string; name: string; shortName?: string; primaryColor?: string; secondaryColor?: string }
interface Player { id: string; name: string; shirtNumber?: number }
```

A decoded proto `PitchCoordinates` is still assignable to viz's — the brand is
an extra property, and viz never passes one back — so the change is permissive
in the direction that matters.

**`MatchEvent` is replaced by `MatchAction`, which is not the same shape.**
`FootballActionPayload` identifies actors by id (`teamId`, `playerId`) and
carries no id and no clock, because on the wire those are resolved elsewhere.
Rendering needs names, kit colours and a stable React key, so `MatchAction`
pairs the proto oneof with the identity a host has already resolved:

```typescript
interface MatchAction {
  id: string;
  timestamp: number;
  type: FootballActionType;
  location?: PitchCoordinates;
  team?: Team;
  player?: Player;
  actionData: FootballActionPayload['actionData'];
}
```

`ShotMap` takes `MatchAction[]`. Its `selectedShotId`, `onShotClick` and
`getColor` props are unchanged.

**`DataAttribution`'s `source` prop is typed `DataProvider`.** It was typed as
the proto `DataSource` _message_, which made `Record<DataSource, string>` and
`source === 'custom'` type errors that nothing caught. The README always
documented it as the string union it has always been at runtime; only the name
has moved, so no call site changes.

### Fixed: `bun check` typechecked nothing, and CI never ran it

`check` was `tsc --noEmit` against the root `tsconfig.json`, which is
`"files": []` plus project references — build mode is what walks those, so the
command compiled zero files and exited 0. It is `tsc --build --noEmit` now, and
it runs in the quality workflow and before publish.

Turning it on surfaced 115 pre-existing errors across 23 files, all of them invisible for as
long as the command was a no-op. Most were the proto drift above. The rest are
fixed here:

- `src/football/index.ts` re-exported eleven names that no longer existed
  (`MatchInfo`, `ShotEvent`, `PassEvent`, `TackleEvent`, `CarryEvent`,
  `InterceptionEvent`, `isShotEvent`, `isPassEvent`, `isTackleEvent`,
  `isCarryEvent`, `isInterceptionEvent`), so `@breakingthelines/viz/football`
  was a broken subpath. It exports what exists.
- `formation-board.stories.tsx` read `player.number`, which is `shirtNumber`.
- `shot-map.stories.tsx` read `.outcome` and `.xg` straight off an event and
  treated `.team` as non-optional — leftovers from a viz-local type that had
  been gone for months.
- `withReducedMotion` is typed as a Storybook `Decorator` rather than as a bare
  `ReactNode` function, which six block story files were failing on.
- Six story files with `render`-only stories now declare default `args` on their
  `meta`, the pattern `StoryObj<typeof meta>` requires.
- `erasableSyntaxOnly` is off: protoc-gen-es emits `export enum`, which is not
  erasable. Both bundlers viz uses compile enums, so nothing downstream depended
  on it.
- `tsconfig.node.json` sets `jsx`, so `.storybook/vitest.setup.ts` can resolve
  `preview.tsx`.

### Added: a unit test project

`vite.config.ts` gains a node `unit` project alongside the browser `storybook`
one, and `src/football/types/types.test.ts` pins the type guards and
`actionTypeName` directly. Every test viz had was a Storybook play function, so
a pure-logic regression could only be caught through a rendered component.

### Changed: the vendored types are generated from one file, not the whole tree

`src/generated` holds `game/v1/types/football/football_pb.ts` and nothing else.
The sync workflow used to copy all of `gen/ts/btl/game`, which drags in
`game_service_pb.ts`, `game_pb.ts`, `stats_pb.ts`, `engagement_pb.ts` and
`entity_pages_pb.ts` — files whose imports reach `../../common`, `../../context`,
`../../identity`, `../../notification` and `../../squad`, packages the copy step
never writes. Those five arrived in sync PR #2 permanently broken. protos now
generates the sync from a template scoped to `football.proto`, which is
self-contained. See breakingthelines/protos.

Vendored at protos `8e0c6e9` (v0.159.0), generated by protoc-gen-es v2.14.1 —
byte-identical to protos' own committed `gen/ts`.

### Migrating platform

`src/lib/viz-adapters.ts` is the only consumer that touches any of this, and it
is exact-pinned at `0.15.0`, so nothing breaks until it bumps. When it does, it
already half-uses `FootballActionType`, so most of the work is renaming
`EventType` to it and `eventData` to `actionData`, and building the local `Team`
/ `Player` objects it was already shaping by hand. Check
`shotOccurrencesToMatchEvents` and `hasShotCoordinates` before porting either:
both are dead code there, and deleting them is likely cheaper than migrating
them.
