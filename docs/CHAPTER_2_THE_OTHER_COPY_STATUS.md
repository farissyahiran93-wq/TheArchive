# Chapter 2 implementation status

Scenes 11–20 use the canonical Chapter 1 handoff. The playable dialogue contains 100 decisions and 300 response options. The campaign can reach 40%, save the locked previous revision and become eligible for Chapter 3. See the [canonical flow](CHAPTER_2_CANONICAL_FLOW.md) for the scene and evidence dependencies and the [pinned V2.0 brief](sources/chapter2-the-other-copy-v2/CHAPTER_2_IMPLEMENTATION_BRIEF.txt) for the screenplay.

## Chapter 1 test baseline

The five failing suites were rerun in an isolated export of commit `2f23516` with the same Node dependencies. That baseline reproduced all 53 failures. The Chapter 2 changes did not introduce those failures.

| Test suite | Baseline failures | Cause and change |
| --- | ---: | --- |
| `masterScene01V2.test.ts` | 1 | A V4 fixture entered the current V7 name prompt. The fixture now explicitly starts V4 and still checks all its choices and serialized responses. |
| `masterScene02.test.ts` | 12 | The historical group tests inherited the new opening before joining. The fixture now pins the intended opening. Explicit restart expects the current V7 entry into the V4 group graph. |
| `masterScene03.test.ts` | 2 | The private-handoff and biscuit-photo fixtures used the outdated opening sequence. The tests now enter the intended historical opening and preserve their original assertions. |
| `masterScene04.test.ts` | 34 | The setup never reached the required Scene 3 completion because it tried V4 choices from V7. The tests now play the intended checkpoint into the cinematic and V5 flows. |
| `masterReplay.test.ts` | 4 | The replay setup never got through the opening and downstream recovery was undefined. The fixture starts in V4 and the old Scene 1 restart asserts the current V7 opening. |

No unit tests were removed or skipped. The isolated corrected suite passed all 55 tests, including the two that passed at baseline. The full unit suite after adding Chapter 2 route coverage passed 1,626 tests.

## Runtime and saves

- The Chapter 2 controllers extend the existing pure continuation chain and persisted timer. Scenes 11–13 retain their prior fields, receipts, messages and choices. An existing Scene 13 completion can start Scene 14 from its receipt.
- TRACE keeps the Chapter 1 archive and stores the comparison, three reconstruction stages, transcript position and locked-reference state alongside it. Recovery stops at 20%, 30% and 40% at the authored boundaries.
- Scene 16 conversations can be played in any order. Nora requires an explicit introduction request. The Board receives discovery records as the player reaches them. The group and individual evidence disclosures have separate recipient receipts.
- Lucas remains outside Same Old Chaos. His private capture proves that Daniel discussed a backup and leaves the existence and custody of the package unresolved.
- Development scene replay uses saved, validated entry checkpoints. Previously visited scenes without a recorded checkpoint remain unavailable for replay. Final-release mode uses the project’s existing control gate.

## File inventory

- **Content** `src/content/chapter2Recovery.ts`, `src/content/chapter2FinalActs.ts`, `src/content/masterChapterMetadata.ts`. Prior Scene 11–13 files are `src/content/chapter2Warning.ts` and `src/content/chapter2Discussion.ts`.
- **Controllers and persistence** `src/game/chapter2Recovery.ts`, `src/game/chapter2Finale.ts`, `src/game/campaign.ts`, `src/game/engine.ts`, `src/game/masterCaseFile.ts`, `src/game/masterContinuations.ts`, `src/game/masterScene05.ts`, `src/game/phonePresentation.ts`, `src/game/sceneLibrary.ts`, `src/game/store.ts` and `src/game/types.ts`. Prior Scene 11–13 controllers are `src/game/chapter2Warning.ts` and `src/game/chapter2Discussion.ts`.
- **Phone and TRACE UI** `src/App.tsx`, `src/ui/Chapter2ActChat.tsx`, `src/ui/Chapter2TraceRecovery.tsx`, `src/ui/Chapter2TraceFinale.tsx`, `src/ui/MainMenu.tsx`, `src/ui/MasterScene08Chat.tsx`, `src/ui/MasterTrace.tsx`, `src/ui/MasterUnknownConversation.tsx`, `src/ui/Messenger.tsx`, `src/ui/PrivateChatTimeline.tsx` and `src/ui/Scene01Chat.tsx`. The existing Scene 11–13 changes include `src/ui/LucasPhotoChat.tsx` and `src/ui/MasterScene10.tsx`.
- **Tests** `src/game/masterOpeningFixture.ts`, the five Chapter 1 suites above, `src/game/chapter2Finale.test.ts`, `tests/e2e/chapter1-release-continuity.spec.ts` and `tests/e2e/chapter2-trace.spec.ts`. Prior tests include `src/game/chapter2Warning.test.ts`, `src/game/chapter2Discussion.test.ts` and `tests/e2e/chapter2-the-other-copy.spec.ts`.
- **Documentation** `docs/CHAPTER_1_CANONICAL_FLOW.md`, `docs/CHAPTER_2_CANONICAL_FLOW.md`, `docs/CHAPTER_2_AUDIO_MANIFEST.md` and this report.

## Browser and integration verification

- The production-preview canonical suite passed 2/2. A fresh playthrough sent the current V7 name and title and followed its direct group entry, completed Chapter 1, then opened Sophie’s new Scene 11 message. The other test verified legacy route switches and save export.
- The final focused Chapter 2 browser suite passed 6/6 on mobile and desktop viewports, including the complete 100-decision journey. Coverage includes draft reload, Lucas’s private capture, manual TRACE transfer, readable-region comparison, audio reconstruction to 40%, saved transcript seeking and the locked revision on reload.
- A separate mobile run passed all 100 dialogue decisions in the real phone UI. It started at the canonical Chapter 1 completion receipt, kept evidence private and reached the Chapter 2 ending after the locked reference was discovered. Three engine integration routes cover every option index, multiple social-chat orders, explicit disclosure, saved state during each investigation, retained identity and Board positions.
- The complete browser journey uncovered three Chapter 2 defects. The group-to-Lucas handoff now starts when the final group message arrives even if the group is closed. Fragment controls wait until the preceding reply completes. Independent social queues are serviced in deadline order, and the phone timer rearms when advancing one queue leaves another with the same deadline.
- Normal and final-release builds passed. The final-release bundle excludes the Chapters & Scenes control. Vite reported the existing size warning for the main JavaScript bundle.

## Release status

The pre-stabilization browser run finished with 174 passing and 54 failing tests out of 228. The V2.2 broad development run finished with 194 passing and 35 failing out of 229. It included failures in historical routes, stale fixtures and timeouts while the development server received edits. The final focused Chapter 2 suite and the separate production-preview canonical suite passed. Release status remains media-incomplete and regression-verification-incomplete. The development run overlapped workspace edits and the complete fixed-build browser suite has yet to be verified.

The timed transcript, timed seek, pause, replay and corrupt-segment visualization are usable. The prerecorded voice mix and signal waveform remain pending. Noah’s coffee and dinner images and Ana’s old memory image are integrated as chat attachments. Reused canonical portraits and the authored Lucas capture are available. See the [audio manifest](CHAPTER_2_AUDIO_MANIFEST.md).

The V2.2 evidence is documented in the [browser regression report](CHAPTER_2_REGRESSION_REPORT.md) and [media asset manifest](CHAPTER_2_MEDIA_ASSET_MANIFEST.md).
