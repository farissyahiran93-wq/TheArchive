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

This is not milestone completion. The preview is not persisted or connected to campaign rewards; it has no score, obstacle-specific fish targeting, inventory boosters, lives, mission-level grouping or V11 story gate. Tests of combinations assert basic result bounds, not exhaustive affected-cell correctness. Cascades, falling tiles, effects and special combinations do not yet have a full staged animation pipeline. If 2,000 reshuffle attempts fail, the board is retained to avoid destroying special tiles and could remain stuck. A complete V11 playthrough, all mobile/performance tests and the full browser suite remain outstanding.
