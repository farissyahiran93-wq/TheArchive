# V11 continuation — working verification notes

Status: in progress. This is not a release or a completed V11 milestone.

The working branch is `codex/v11-gameplay`, based on `f6ab2e2692e4d5ed3ec9d2e9be93c59343ed0e89`. Pre-existing notification changes were retained. No save-store migration, APK, deployment or push has been performed.

## Chapter 5

`src/content/chapter5Screenplay.ts` and `src/game/chapter3.ts` implement Scenes 41–50, branch handling, a completion receipt and the Scene 48 recovery checkpoint. The focused `chapter5.test.ts` exercises all ten decisions per scene for each of three response positions, reloads and the final receipt. The production browser test `tests/e2e/chapter5.spec.ts` passed from a seeded completed Chapter 4 save, exercising 100 decisions and the ending. The continuous production browser test also reached and completed Chapter 5 from a fresh game. These checks do not validate every mixed branch combination or all media.

## Messaging work

The V8 private-session scheduler now schedules Lucas's existing optional apology after group completion for newly started private sequences. It preserves an already existing session when Scene 4 begins. The Messages list waits for an actual Lucas message for that sequence, and the old Lucas initialization button is removed. Existing saves are not rewritten into a new dialogue revision. Notification reads are restricted to notices associated with the open thread; the icon count includes projected message notices from later chapters. Further browser coverage across historical routes, foreground calls, reloads and all screen sizes remains necessary.

## Verification performed during this continuation

- Typecheck and lint passed. The previous notification lint warning no longer appears.
- Full unit suite passed sequentially after the Lucas and unread changes: 104 files / 1,714 tests.
- Focused messaging and Lucas unit tests passed after those changes: 3 files / 13 tests.
- Production build passed after the messaging changes, with a bundle-size warning.
- Production browser tests: Chapter 5 from seeded Chapter 4, and two focused Chapter 1/Scene 4 tests passed. These do not constitute the full New Game-to-ending acceptance.
- Full browser regression was interrupted after two passing tests because subsequent messaging changes made its build stale; it produced no suite result. The separate production browser test `chapter1-release-continuity.spec.ts` passed from New Game through the five-chapter ending on one save (5.1 minutes). It uses V10 automatic recovery, not V11 puzzle completion.

## Remaining V11 work

The V11 versioned Scene 3/4 dialogue and automatic TRACE access, recovery terminal, lives, mission-to-story reward pipeline, 50-scene migration, legacy save handling, full playthrough, mobile layouts and media verification are not complete. The existing optional TRACE viewer and historical consent/save receipts must remain safe until replacement gates and versioned compatibility have been implemented and verified. Do not claim release readiness on the evidence above.

## Existing recovery mapping (audit, not the requested V11 registry)

The eight configurations in `src/game/campaignRecovery.ts` have target/move pairs `30/20`, `35/20`, `40/20`, `45/20`, `45/19`, `50/19`, `55/19`, `60/18`. Mission availability is sequential and limited to 2 after TRACE access, 4 after Scene 5 completion, 6 after the Chapter 2 Scene 15 checkpoint, and 8 after the Chapter 2 audio conversation reaches its gate. Existing reducers use completed counts of 2, 4, 6 and 8 at recovery checkpoints.

This is not yet V11 mission progression: `advanceMasterContinuations` automatically raises the completed count to the currently available limit on the V10 route. Consequently those credits are not proof of player-completed puzzles. Later campaign recovery percentages come from separate story receipts. Any V11 implementation must version this behavior, retain legitimate old receipts and completed saves, and provide idempotent rewards before removing the old routes; it must not reinterpret old automatic credits as proof of newly played levels.

## V11 special-board development checkpoint

The existing recovery engine has an opt-in `special-v11` ruleset, used by the development preview only. Legacy V10 boards and campaign recovery remain on their prior rules. The new classifier recognizes lines, squares and intersecting lines; the opt-in resolver creates encoded rocket, fish, bomb and core tiles, resolves special swaps using a deterministic activation queue, applies gravity and cascades, and attempts a tile-preserving dead-board reshuffle. Preview tiles show the corresponding symbols. An animated swap/reversal locks input while in flight and respects reduced motion.

Tests: 105 unit files / 1,735 tests passed; the added test file covers pattern recognition, initial board generation, invalid swaps, all ten combination categories at a basic level, and 50 seeded board runs. The focused Playwright preview tests passed for production exclusion and compatibility mode tap/swipe/replay. Typecheck, lint and production build passed; Vite still warns about bundle size.

This is not milestone completion. The preview is not persisted or connected to campaign rewards; it has no score, obstacle-specific fish targeting, inventory boosters, lives, mission-level grouping or V11 story gate. Tests of combinations assert basic result bounds, not exhaustive affected-cell correctness. Cascades, falling tiles, effects and special combinations do not yet have a full staged animation pipeline. This earlier checkpoint had an unresolved dead-board fallback; see the subsequent update below. A complete V11 playthrough, all mobile/performance tests and the full browser suite remain outstanding.


## V11 board recovery and effect audit — continuation

The V11 preview now attempts a tile-preserving shuffle, then reconstructs ordinary tiles while retaining special tiles. If neither yields a valid match-free board with a legal move, the state exposes a technical restart instead of leaving the player trapped. The preview restart does not count as a level failure; the campaign has no V11 lives or technical-restart integration yet. Initial board generation now has a bounded fallback.

An optional resolution trace records affected cells, activated specials, and pre/post gravity boards without changing save data. Tests cover exact first-stage footprints for rocket orientations, bomb combinations at center and edges, fish combinations, core combinations, core/normal and core/core; they also check survivor ordering, overlapping clears and single activation. A core-combination bug that replaced another existing special before activation was fixed. These checks cover the existing 6×6 fragment-only rules, not obstacles, scoring or other board dimensions.

This does not implement the Scene 4 vertical slice, campaign V11 migration, lives, inventory boosters, falling/cascade/VFX/audio pipeline, terminal dashboard or full V11 playthrough. Preview state remains nonpersistent. Full mobile performance and all browser regression remain outstanding.

Verification of this continuation: typecheck and lint passed; the full unit suite passed 106 files / 1,771 tests; the production build passed with the existing bundle-size warning; and both focused browser tests passed (production preview exclusion and compatibility preview tap/swipe/replay). The forced technical-restart path was exercised in unit tests, not visually in the browser. The full browser suite and V11 campaign playthrough were not run.

## V11 campaign vertical slice — development route

A new save created with `?v11-recovery` in a development build records `traceCampaign.flow: 'v11'`. Existing V10 saves are not converted and the query is ignored by final-release builds. In this route Scene 4 grants internal TRACE access after the last sent response. The existing Cipher thread offers an Open TRACE card, and a recovery terminal hosts the same special-board engine with its board and move count in the existing save.

The first actual recovery level awards the idempotent `TA-V11-RECOVERY-001` receipt and the existing unverified `TA-PH-MESSAGE-JUNE-01` fragment; the existing Scene 5 conversation is not started before that receipt. The second V11 level is tied to `TA-V11-RECOVERY-002` and the existing Missing Hour conversation. The development bypass calls the same reducer. Retrying after a failure and replaying an earned level do not create a duplicate first receipt. The dashboard presents 0%, 10% or 20% from these receipts; its scope is the first two Chapter 1 recovery blocks only.

This is an isolated development slice, not a migrated campaign or release. Later Chapter 2–5 recovery checkpoints are not yet mapped to V11 and will not advance correctly. Lives, booster inventory, visual cascade/falling effects, comprehensive mobile performance, full save migration, technical-restart browser coverage and complete V11 campaign acceptance remain outstanding. The board is committed on completed swaps; closing during a swap animation leaves the prior committed board.

Verification of the campaign slice: typecheck, lint and production build passed (bundle-size warning); the full unit suite passed 107 files / 1,777 tests. The V11 compatibility-mode browser playthrough passed from New Game through the first real recovery and delivered fragment. A seeded campaign fixture passed basic board accessibility checks at 320×568, 360×800, 390×844, 412×915 and 430×932 after scrolling the board into view; this does not establish that the whole interface fits without vertical scrolling. Browser fixtures also passed technical restart without a recorded failure or clue, and persisted a played move across reload. No lives are implemented, so life deduction could not be tested. Initial browser attempts encountered overly broad locators and a paused-clock fixture issue; the corrected tests passed. These checks are not a full browser regression, mobile performance evaluation or a complete V11 playthrough.

## V11 dedicated gameplay layout

The development campaign now separates the scrollable recovery dashboard, compact active gameplay and recovery result. The active screen shows the board, moves, objective and pause control without dashboard content above it. It retains the existing puzzle reducer and save state. Lives and inventory boosters remain unimplemented and are not shown as functional controls.

Verification: typecheck passed; lint passed; the full unit suite passed 107 files / 1,777 tests. Five compatibility browser viewport checks (320×568, 360×800, 390×844, 412×915, 430×932) passed without scrolling the board; the tests checked board bounds, absence of gameplay overflow and a minimum 40 px tile width. The 320×568 screenshot was visually inspected. Reload and technical-restart browser tests passed. A New Game through first actual recovery and Cipher clue passed in the compatibility browser. The production build executed by Playwright passed with the existing bundle-size warning. This is not full V11 campaign verification or a performance measurement.

Remaining work includes falling and cascade animation, special effects and audio, lives, inventory boosters, browser verification of Missing Hour, Chapter 2–5 mission integration, V10 migration, full browser regression and complete V11 playthrough. The current V11 route remains development-only.

## V11 recovery animation continuation

The V11 resolution trace now includes source/destination movement for surviving tiles and spawn destinations. The recovery grid uses those engine results to stage clearing and distance-based falling for each cascade while locking board input. Reduced-motion mode commits immediately. Leaving during the animation leaves the previous committed move intact. This is an initial animation implementation: dedicated rocket, bomb, fish and core effects, audio, stable tile identities across the whole React tree and visual playtesting of long cascades remain outstanding.

Validation: typecheck, lint and the full unit suite passed (107 files / 1,778 tests). A focused browser test with reduced motion disabled verified that input is marked busy during the sequence and the resulting saved board matches the reducer. The Playwright production build passed with the existing bundle-size warning. Full browser regression, mobile performance measurement, lives, boosters, Missing Hour browser playthrough and Chapter 2–5 migration remain outstanding.

## V11 lives — development route

V11 campaign recovery now persists up to five lives in the existing recovery state. A genuine failed move decrements one life in the same reducer update as failure; invalid swaps, victories, reloads and technical restarts do not. One life regenerates every 30 minutes from a persisted deadline; the development playtest can restore lives through the existing restricted shortcut. At zero lives, new recovery attempts are blocked while phone navigation remains available. Existing V10 states are not changed; existing V11 saves without a lives field start with five.

Typecheck, lint and production build passed (existing bundle-size warning). The full unit suite passed 108 files / 1,781 tests. Seven focused browser tests passed for five screen sizes, recovery resume and technical restart; a further zero-life browser test passed and confirmed access to Messages. This does not verify life behavior for unimplemented boosters or later campaign milestones. Lives remain development-only through the V11 route; boosters, special VFX/audio, interrupted-animation exploit analysis, Missing Hour browser playthrough, later chapter integration and full migration remain outstanding.

## V11 recovery booster inventory

The V11 board exposes Hammer, Free Swap, Shuffle, Pulse Charge and Extra Moves with saved inventory. Hammer and Charge use explicit target confirmation, and Charge previews its initial affected area. Free Swap resolves matches without spending a normal move. Shuffle uses a validated permutation, and Extra Moves adds five while the attempt is active and has room below the save limit. An exhausted attempt has already recorded its failure and cannot be rescued by Extra Moves.

The reducer applies a successful booster and its inventory deduction in one update through the existing mission reward path. Stale actions targeting the previous board are rejected. Booster activation currently resolves immediately. Full animation interruption coverage, booster-specific audio and VFX, later campaign checkpoints and V10 migration remain pending.
Verification: typecheck, lint, 1,786 unit tests, Playwright production build and five no-scroll viewport checks passed.

## Missing Hour and Chapter 2 recovery gates

A seeded browser playthrough used actual swaps to complete Missing Hour. It verified the locked discussion before completion, one recovery receipt, 20% progress and delivery of the existing Cipher dialogue. The fixture starts after Scene 5.

V11 levels 3 and 4 now gate the existing Chapter 2 contact export and audio recovery at 30% and 40%. The Chapter 3 entry check accepts the V11 completion count. The later chapters still use their existing narrative milestones and have no dedicated V11 puzzle gates.

Typecheck, lint, 1,786 unit tests and the Playwright production build passed. Chapter 2 end-to-end play, interrupted-animation coverage, migration, VFX, audio and the full V11 playthrough remain outstanding.

## V11 conversation recovery gates for Chapters 3–5

The development route pauses before Scenes 23, 28, 35, 39, 45 and 48 until the corresponding TRACE mission receipt exists. Finishing the puzzle resumes the existing authored scene. Previous Revision and the later recovery revelations retain their original dialogue and evidence identifiers. The existing 50%, 60%, 70%, 80%, 90% and 100% displays follow the authored milestones. The V10 catalog retains eight levels. V11 adds two level configurations for its ten canonical checkpoints.

Six focused fixtures completed the late missions using puzzle swaps and verified that each next scene opens once. These fixtures do not verify every scene, manual dependency, optional media, or a continuous browser playthrough. Contact Export and Recovered Audio still need browser playthrough coverage.

## Chapter 2 browser checkpoint verification

Two compatibility browser fixtures completed blocks 003 and 004 with actual swaps. Each checked that the clue was absent during play, then verified its evidence, one receipt, the 30% or 40% progress display and the corresponding Cipher message after returning from TRACE. The fixtures start at the recovery checkpoints.

Return to Conversation now selects the active chapter's queued NPC thread when available, falling back to its latest delivered thread. This navigation change still needs focused late-chapter browser coverage. Chapter 1 canon lists 10% for The Digital Archive and 20% for The Missing Hour. The full Scene 1–50 audit and continuous V11 playthrough remain outstanding.

## V11 default for New Game

New Game and the fresh phone entry now write the V11 recovery marker in both development and release builds. The URL parameter is no longer required. Continue opens the saved route. Existing V10 saves retain the compatibility path, and final releases still hide playtest controls. Older browser scripts that start a fresh game and expect automatic V10 recovery now need an explicit V10 fixture.
Production browser verification passed from New Game at the plain URL through the first TRACE victory and Cipher clue.
