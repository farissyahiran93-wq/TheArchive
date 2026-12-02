# Chapter 3 regression report

Chapter 3 — The Hidden Record uses Chapter 1–2 V9 commit `69332eaa` as its baseline. The production verification build is `dist/chapter3-release`.

## Typecheck

`npm run typecheck` passed.

## Lint

`npm run lint` completed with one existing hook dependency warning in `MasterUnknownConversation.tsx`.

## Unit suite

`npm test -- --maxWorkers=4` passed all 1,684 tests in 99 files. The Chapter 3 suite exercises all 300 authored choices across three full runs. It restores saved drafts and queued NPC replies, checks progression through the three TRACE recovery values, verifies unique message IDs and checks the Chapter 4 eligibility receipt.

## Production build

`VITE_FINAL_RELEASE=true npm run build -- --outDir dist/chapter3-release` passed. Vite reported a JavaScript chunk larger than 500 kB after minification.

## Browser verification

| Run | Passed | Failed |
| --- | ---: | ---: |
| Historical V9 full-suite reference | 16 | 220 |
| Chapter 3 candidate full browser suite | 17 | 221 |
| Final production build full browser suite | 16 | 222 |
| Final production build focused playthroughs, after correcting the Chapter 3 test | 2 | 0 |

The final full suite ran 238 tests against `dist/chapter3-release`. By file and test title, 220 failures are shared with the historical V9 run. The Lucas capture assertion expects a mandatory view before the second reply. The same failure occurs on the V9 release build freshly compiled from `69332eaa` with `VITE_FINAL_RELEASE=true`, where the conversation-first route makes that view optional. The historical V9 preview passed that assertion. Chapter 3 left both behaviors intact.

The other difference was in the new Chapter 3 test. It tried to reopen Documents from the dashboard while TRACE had already restored the Documents view. The test now returns to the dashboard explicitly before checking the module. Both focused mobile journeys passed against the same production build afterward. The full-suite failure count above is the original count from that run.

The first journey starts a new game and reaches the Chapter 2 ending. The second starts with a compatible Chapter 2 completion save and plays all 100 Chapter 3 decisions. It restores a selected draft after reload, opens Documents at both milestones, checks Earlier Revision content and reopens the ending after completion. The current run does not establish a green full browser suite.

Reports are under `test-results/chapter3-release.json` and `test-results/chapter3-release-focused.json`. The V9 comparison is under `test-results/v9-full.json` and `test-results/chapter3-v9-production-capture.json`.

## Canon and media decisions

The specific Chapter 3 screenplay governs TRACE checkpoints. Dialogue carries the chapter between 40%, 50% and 60%, with Previous Revision unlocked in Scene 28. The V9 identity direction keeps Eli separate from Unknown Sender. Unknown Number has a separate conversation in Scene 30. Chapter 4 receives an eligibility receipt at the ending and remains unavailable for play.

See [Chapter 3 media asset manifest](CHAPTER_3_MEDIA_MANIFEST.md) for the unavailable waterfront photograph, cover and optional voice recordings.

## Changed files

- Screenplay and chapter metadata — `src/content/chapter3Screenplay.ts`, `src/content/masterChapterMetadata.ts`.
- Runtime and persistence — `src/game/chapter3.ts`, `campaign.ts`, `engine.ts`, `masterCaseFile.ts`, `phonePresentation.ts`, `sceneLibrary.ts`, `store.ts`, `types.ts`, and `src/App.tsx`.
- Phone and TRACE UI — `src/ui/Chapter3Chat.tsx`, `Chapter3Trace.tsx`, `Chapter2TraceFinale.tsx`, `HomeScreen.tsx`, `MainMenu.tsx`, `MasterTrace.tsx`, `Messenger.tsx`, `PhoneNotifications.tsx`, `PrivateChatTimeline.tsx`, and `master-trace-workspace.css`.
- Tests — `src/game/chapter3.test.ts`, `tests/e2e/chapter3.spec.ts`, and `tests/e2e/chapter2-trace.spec.ts`.
- Documentation — this report and `docs/CHAPTER_3_MEDIA_MANIFEST.md`.
