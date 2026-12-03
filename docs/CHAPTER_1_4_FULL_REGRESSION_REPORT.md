# Chapters 1–4 regression report

The development branch is `codex/chapter4-the-buried-truth`, based on `e666c46a`. The baseline reports 1,684 passing Vitest cases and 239 passing Playwright cases.

## Coverage

- Chapter 4 unit coverage traverses all three response positions across the 100 decisions. It restores saved drafts and every queued delivery, checks one Send per choice, preserves Chapter 3 and player identity data, checks the Scene 37 identity gate and verifies both milestone and completion receipts.
- The production browser suite includes a new save played from Chapter 1 through Chapter 4 and a separate existing Chapter 3 completion save. The latter covers the Chapter 4 milestones, the imported photograph and audio player, draft restoration before the name reveal and the retained identity after reload, the text-only interactive call and the ending after reload.
- Production and compatibility tests still run as separate projects. The Chapter 3 ending expectation now uses the approved Chapter 4 title, The Buried Truth.
- The same chat runner now serves Chapter 3 and Chapter 4. Their save states remain separate. Chapter 4 requires the Chapter 3 ending receipts and never rewrites the earlier queued or delivered messages.

## Results

| Check | Result |
| --- | --- |
| Typecheck | Passed |
| Oxlint | Passed |
| Production build | Passed, with Vite's existing large-chunk warning |
| Full Vitest suite | 1,688 passed across 100 files |
| Full Playwright suite | 240 passed, 0 failed, 0 skipped, 0 flaky |
| Production browser project | 19 passed |
| Compatibility browser project | 221 passed |
| Focused production journeys | 2 passed |

The production project used `dist/chapter4-candidate`, built with `VITE_FINAL_RELEASE=true`. The compatibility project used the repository's compatibility server. The two production journeys reached the Chapter 4 ending and verified Chapter 5 eligibility after reload. Machine-readable reports are `test-results/chapter4-full.json` and `test-results/chapter4-focused.json`.

## Limitations

The duration of a real-time playthrough has not been measured. Browser automation advances the clock but still verifies message sequencing and explicit Send. Daniel's approved call audio, June's photo and Adrian's portrait remain pending. The call fallback uses the existing phone UI, and Chapter 5 is represented by its saved eligibility and ending label.


## V10 Cipher revision

The V10 branch begins at `e666c46a` and includes the original Chapter 4 commit `b91d3867`. The revised production build is `dist/cipher-v10-verified`. The previous sections record the pre-V10 implementation.

The new unit cases cover 30 decisions across Scenes 4–6, including all three response positions, alias persistence, the unchanged identity of the thread and continuation after accepting, deferring or declining TRACE. The unit and production browser coverage still exercises the Chapter 3 completion save, Scene 37 identity gate, the Scene 40 interactive text call and Chapter 5 eligibility.

Earlier partial browser runs found a compatibility assertion using the old typing label and timing failures in three Act I historical tests. The label assertion now follows the visible anonymous name, and the historical tests wait for the authored delivery or button while advancing the fake clock. All five focused compatibility cases passed on the production build and compatibility server pair.

| Check | Final V10 result |
| --- | --- |
| Typecheck and Oxlint | Passed |
| Production build | Passed, with the existing large-chunk warning |
| Vitest | 1,692 passed across 101 files |
| Playwright | 240 passed, 0 failed, 0 skipped, 0 flaky |
| Production project | 19 passed |
| Compatibility project | 221 passed |

The production project completed Chapter 1 to Chapter 4 in one fresh save, continued from a separate Chapter 3 save, and reopened the ending after reload. The full report is `test-results/cipher-v10-final.json`.

The global target of 400 decisions remains open. The existing five-decision Maya conversations in Scenes 8 and 9, the historic V9 recovery gates, and the outstanding optional voice and image assets are documented in the narrative and media reports. No Chapter 5 runtime has been added.
