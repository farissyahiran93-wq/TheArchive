# Chapter 1 Scene 4 side conversations

- Lucas Grey and Ana Pierce each have two optional private decisions with three distinct reactions per decision. The first two beats of each conversation come from the archived V6 full conversation. Ana’s ending incorporates her approved waterfront photo beat from later in that manuscript. The supplied WebP opens in the existing fullscreen viewer.
- The Scene 4 scheduler delivers both introductions separately. Players can open either chat first, leave during typing, reload with an unsent draft, or continue the main route. The Scene 4 Unknown conversation retains its ten decisions and thirty options. The side conversations award no evidence and do not change the group roster.
- Lucas’ existing private history is retained. A save with the earlier private apology does not get another one. If players complete the new apology, the later photo thread can continue at its first non-apology beat.
- Side conversations reuse the persisted private-chat scheduler and stable message IDs. Unfinished decisions remain accessible on later scenes. Ana’s Chapter 2 chat offers an explicit switch back to the earlier exchange when it still has a reply pending.

## Verification

The controller tests exercise all twelve response branches, normalized saves, independent drafts, one-time photo delivery and legacy apology suppression.

### Historical baseline

The production baseline was rebuilt from main at `d5e5ea64`, whose tree matches development commit `01dadfbc`. The full browser suite recorded 12 passes and 220 failures across 232 cases. The earlier V8 run with 221 failures used a different tree. The baseline failures grouped by the first failed operation were:

| First failed operation | Cases | Classification |
| --- | ---: | --- |
| Direct phone unlock, historical replay, or another development-only control | 197 | QA entry or setup incompatible with the production route |
| Legacy Sophie opening or Settings restore control | 22 | Older screenplay or menu expectation |
| Continue Game on a save displayed as an archived campaign | 1 | Fixture ineligible for production Continue |

A failure before the intended assertions provides no result for the feature under test. Historical feature checks selected for compatibility QA are reported separately.

### Current regression found during testing

The first current browser run reached Chapter 2 with Lucas’s Scene 4 reply still available. While the Chapter 2 message was pending, the earlier composer could receive a reply that the player intended for the new scene. The earlier composer now requires an explicit action once the Chapter 2 discussion starts. The campaign test still leaves the optional Scene 4 thread unfinished and expects Lucas’s Chapter 2 capture after the first response.

### Final production build

| Check | Result |
| --- | --- |
| Typecheck | Passed |
| Lint | Passed |
| Production build | Passed with the existing bundle-size warning |
| Full unit suite | 1,659 passed in 94 files |
| Full production Playwright suite | 14 passed, 220 failed, 0 skipped out of 234 |
| Full compatibility replay | 221 passed, 12 failed, 0 skipped out of 233 |
| Scoped legacy tests on compatibility QA | 5 passed |
| Targeted recovery tests on compatibility QA with playtest enabled | 3 passed |

The final production suite passed the optional Scene 4 browser case, the fresh Chapter 1–2 route, the Scene 7 call handoff and TRACE at 20% on that route, the existing Scene 13 save, the four Chapter 2 media checks, and Chapter 3 eligibility. The two new browser cases passed in the same full run. The Chapter 1–2 campaign passed after the Lucas composer fix. The same 220 historical failures remain after matching the renamed historical Scene 2 replay case. A rebuild after whitespace cleanup produced identical production asset SHA-256 hashes.

The initial unit run had one five-second deadline failure under concurrent browser load. The full unit rerun passed with a test-specific 15-second cap for the story traversal. No assertions were removed. The production browser result remains a release blocker.

### Compatibility replay

The optional compatibility suite enables historical routes and used the existing Playwright filter for the production-only canonical test. Its static build did not enable the separate instant recovery shortcuts. Three tests that required those shortcuts passed with `VITE_GAME_PLAYTEST=true`. Five older Bulletin and Mirror cases passed on the focused compatibility builds for both baseline and current code after failing during the full run. The fresh Chapter 1–2 compatibility run exhausted its time limit during the host interruption with Send visible. The same campaign case passed in the full production run.

Three V7 browser cases were creating V8 saves by default. The fixtures now explicitly seed V7, and the identity cases open Same Old Chaos manually. Their dialogue and identity assertions are preserved. These fixture-only changes were verified on compatibility QA after the full production run. The production artifacts stayed identical.

The baseline and final production Playwright results are recorded in `test-results/side-baseline.json` at the primary checkout and `test-results/side-final.json` at the development worktree. The supplemental result is `test-results/side-compat-full.json` at the development worktree.

## Changed files

The development commit also includes the previously uncommitted Scene 1–6 V8 implementation on this worktree.

- `docs/CHAPTER_1_CANONICAL_FLOW.md`
- `docs/CHAPTER_1_SCENE_4_SIDE_CONVERSATIONS.md`
- `docs/CHAPTER_1_SCENES_4_6_V8.md`
- `docs/CHAPTER_1_V8_IMPLEMENTATION.md`
- `src/App.tsx`
- `src/content/actIRegistry.ts`
- `src/content/masterChapterMetadata.ts`
- `src/content/masterSceneV8.ts`
- `src/content/openingV8Script.ts`
- `src/content/scene04SideBeats.ts`
- `src/content/scene04V8.ts`
- `src/content/scene05V8.ts`
- `src/content/scene06V8.ts`
- `src/game/engine.ts`
- `src/game/lucasPhoto.ts`
- `src/game/masterOpeningFixture.ts`
- `src/game/masterScene01.test.ts`
- `src/game/masterScene02.test.ts`
- `src/game/masterScene04.ts`
- `src/game/masterScene05.ts`
- `src/game/masterScene06.ts`
- `src/game/openingPrivateV8.ts`
- `src/game/openingV8.test.ts`
- `src/game/phonePresentation.ts`
- `src/game/scene01.ts`
- `src/game/scene04Sides.test.ts`
- `src/game/sceneLibrary.ts`
- `src/game/sceneV7.test.ts`
- `src/game/store.ts`
- `src/game/traceV8.test.ts`
- `src/game/types.ts`
- `src/ui/Chapter2ActChat.tsx`
- `src/ui/LucasPhotoChat.tsx`
- `src/ui/MasterScene05Conversation.tsx`
- `src/ui/MasterScene06Conversation.tsx`
- `src/ui/MasterScene08Chat.tsx`
- `src/ui/MasterTimeline.tsx`
- `src/ui/MasterTrace.tsx`
- `src/ui/MasterUnknownConversation.tsx`
- `src/ui/Messenger.tsx`
- `src/ui/PublicStory.tsx`
- `src/ui/Scene01Chat.tsx`
- `src/ui/V8PrivateChat.tsx`
- `tests/e2e/chapter1-release-continuity.spec.ts`
- `tests/e2e/chapter1-trace-v8.ts`
- `tests/e2e/chapter1-v8-opening.ts`
- `tests/e2e/chapter1-v8.spec.ts`
- `tests/e2e/main-menu.spec.ts`
- `tests/e2e/master-scene04.spec.ts`
- `tests/e2e/scene04-sides.spec.ts`
- `tests/e2e/scene-v7-dialogue-corrections.spec.ts`
- `tests/e2e/scene-v7.spec.ts`
