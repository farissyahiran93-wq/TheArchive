# Chapters 1–5 full regression report

The branch starts at the verified V10 commit `2a27d7c8`. Chapter 5 uses the existing saved chat engine and the released Chapter 4 completion gate. Previous histories stay in their original save fields. The new tests cover all three response positions, including save normalization on each draft and queued line, the Scene 44 identity gate, TRACE milestones and the completion receipt.

The first browser candidate played the Chapter 5 text-only path through the final screen but showed an incorrect Continue Game subtitle after returning to the menu. The resume label now prints campaign completion. A historical test also counted a notification banner in addition to a chat bubble. The assertion now scopes to the original conversation without changing its duplicate-message check.

## Results

- Production typecheck and build passed. Vite reported the existing large bundle warning.
- Oxlint passed.
- Standalone Vitest passed all 1,695 cases across 102 files. A run alongside the browser suite recorded three five-second timeouts in older suites.
- Playwright completed all 241 tests in one invocation against `dist/chapter5-v11` for production and the existing compatibility server for historical fixtures. All 20 production tests and 220 of 221 compatibility tests passed. The historical Chapter 2 reunion case hit its 240-second test timeout with the final Unknown reply options visible. The run had no skipped tests.
- Both reunion compatibility tests passed in a separate one-worker run using the same setup and unchanged assertions. The full-suite result remains 240 passed and one timed out.
- The production cases included a fresh mobile save from Chapter 1 through the campaign ending, a completed V10 save through all 100 Chapter 5 decisions, and Chapter 2 media playback and reload checks.

## V12 cinematic rescue

The V12 branch starts at V11 commit fc292f0f. Scenes 45–49 still contain 50 decisions and 150 responses. The five V11 compatibility cases restore the existing draft in each replaced scene and play it through its next boundary. The all-branch tests run the V12 screenplay with save normalization between deliveries.

- TypeScript, Oxlint and the final V12 production build passed. Vite reported a bundle-size warning.
- The final standalone unit suite passed all 1,700 tests across 102 files. An earlier concurrent run had one Chapter 2 finale timeout and 1,699 passing tests. All four Chapter 2 finale cases passed when rerun independently.
- Playwright passed all 241 cases in one six-worker invocation, with 20 production cases on `dist/chapter5-v12` and 221 on the separate compatibility server. Zero failed, skipped or were reported as flaky. The Chapter 2 reunion case that timed out in V11 passed in this full run.
- The fresh save reached the Chapter 5 ending. A completed V10 save also reached the ending, exercising all three optional call offers without media and checking that a declined call stays dismissed after reload.
- The approved V12 media files are still pending. Browser coverage verifies the missing-media path and the existing production media, with final V12 footage and physical-device playback outstanding.
