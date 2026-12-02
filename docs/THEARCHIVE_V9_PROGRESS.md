# V9 conversation overhaul progress

The development checkpoint before this work is `bae5eb03` on `codex/chapter2-final-media`.

## Implemented

- Scene 3 has the supplied Sophie article conversation and all three responses in its existing decision slot. Started Scene 3 sessions retain the version of that decision they already received. Old V8 saves waiting at the article gate resume when Sophie, Maya, Eli and Noah have reached the existing conversation boundary.
- The complete replacement article and its headline, deck, byline and family-photo caption are in [bulletin.ts](../src/content/bulletin.ts). The active Scene 3 card opens it manually. The article uses the existing Daniel portrait, with the only control being Back. The earlier public-copy workflows are still available to their historical routes.
- New Game captures the player's local calendar date and time zone in the existing save. Publication and disappearance use Story Day −3. The article computes offset dates in UTC from a calendar string, so daylight-saving transitions and later changes in device time zone do not shift the dates. Existing V8 saves use the original Scene 1 timestamp in UTC because they have no stored original offset. The date survives a normal save round-trip.
- TRACE Recovery has a reusable six-by-six match-three engine and a development-only playable preview at `/?trace-recovery-preview`. It has eight deterministic seeds, five labelled symbol types, tap and swipe controls, cascading matches, free retries and extra moves after repeated failures. Replaying a completed level does not increase the preview percentage.

## Campaign integration remaining

| Area | Existing implementation to convert |
| --- | --- |
| Scene 4 | `masterScene04.ts` still uses the V8 TRACE offer and installation conversation. |
| Scenes 5–6 | `masterScene05.ts`, `masterScene06.ts`, `MasterTrace.tsx` and `MasterTimeline.tsx` still use the existing manual import, read and timeline gates. |
| Scenes 7–10 | `masterScene07.ts`, `masterScene08.ts`, `masterScene09.ts` and the existing finale retain their V8 sources, discussion and consent gates. |
| Scenes 14–15 | `chapter2Recovery.ts` retains the manual transfer, comparison and reconstruction path. |
| Scenes 16–20 | `chapter2Finale.ts` and the Chapter 2 TRACE views retain their existing source and recovery gates. |

Campaign mission saves, automatic checkpoint rewards, the replacement Unknown conversations and remaining analysis-gate conversions are outstanding. The active campaign still uses the V8 recovery schedule. For the eventual V9 route, the master recovery brief gives 10% after Scene 5 and 20% after Scene 6. The article brief's reference to 20% at Scene 5 describes the preceding route. Existing recovered records still carry their authored timestamp labels. Article reading positions and optional Nora recognition are not persisted by this change.

## Verification

Calendar examples under test include 1 December 2026 → 28 November 2026, 2 January 2027 → 30 December 2026 and 2 March 2024 → 28 February 2024. The same saved day produces the same publication date when the original zone differs.

The screenshots are in the final full browser run's `bulletin-story-date-option-bdbfe-heir-saved-publication-date` output directory.

| Check | Result |
| --- | --- |
| Typecheck | Passed |
| Lint | Passed |
| Production build | Passed, with the existing bundle-size warning |
| Full unit suite | 1,673 passed in 96 files |
| Focused production browser tests | 3 passed |
| Focused preview browser test | 1 passed |
| Previous full production browser result | 14 passed and 220 failed out of 234 |
| Final full production browser result | 16 passed and 220 failed out of 236 |

The 220 failed cases match the previous result by file and title. The two added browser cases passed. The full production suite included a fresh Chapter 1–2 playthrough that ignored the article, the path that opened it, Scene 4 private chats, saved Chapter 2 progression, Chapter 2 media and Chapter 3 eligibility. These runs verified the existing campaign and its original recovery gates. The new match-three engine was independently exercised by tap and swipe in compatibility QA. The full V9 campaign playthrough remains unavailable.

## Modified files

- `docs/CHAPTER_1_CANONICAL_FLOW.md`
- `docs/THEARCHIVE_V9_PROGRESS.md`
- `src/App.tsx`
- `src/content/bulletin.ts`
- `src/content/bulletinConversation.ts`
- `src/game/engine.ts`
- `src/game/openingPrivateV8.ts`
- `src/game/openingV8.test.ts`
- `src/game/recoveryPuzzle.test.ts`
- `src/game/recoveryPuzzle.ts`
- `src/game/store.ts`
- `src/game/storyDate.test.ts`
- `src/game/storyDate.ts`
- `src/game/types.ts`
- `src/GameEntry.tsx`
- `src/ui/BulletinBrowser.tsx`
- `src/ui/public-story.css`
- `src/ui/Scene01Chat.tsx`
- `src/ui/trace-recovery-puzzle.css`
- `src/ui/TraceRecoveryPreview.tsx`
- `tests/e2e/bulletin-story-date.spec.ts`
- `tests/e2e/chapter1-v8-opening.ts`
- `tests/e2e/master-scene04.spec.ts`
- `tests/e2e/trace-recovery-preview.spec.ts`
