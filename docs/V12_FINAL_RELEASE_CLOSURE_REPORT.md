# V12 final release closure report — NOT RELEASE-READY

Date: 10 December 2026. This is a work-in-progress closure assessment, not an approval to deploy. Public release fails both the explicit artifact gate and the human/media and exhaustive narrative acceptance criteria.

Latest Task 01 continuation: 789 source/archive/input and 62 public artifact records; 353 source-side and five artifact paths remain unclassified, plus three generated virtual modules. The private and public module graphs provide hash-bound evidence for 19 individually reviewed stylesheets and four non-narrative utilities; one independently inspected generated stylesheet matches both builds. Later-chapter and historical compatibility sources have been classified private where their contents and imports demonstrate that status. The audit still rejects the historical GCRO record and other private legacy modules in the public graph. Ten audit tests, typecheck and lint passed (lint retains three existing warnings). See [the inventory](V12_CONTENT_INVENTORY_SUMMARY.md) for individual unresolved entries. No gameplay was changed.

Current authority clarification: the canonical Chapter 1 flow authorizes the incomplete June fragment at Scene 5 following V11 TRACE Level 1. The earlier request for an owner decision about that checkpoint is superseded; mixed content and guards still need inspection. Media-review flags identify work for review, not automatic owner-approval requests for every asset. No gameplay changes were made.

Latest Task 01 review: 787 source/archive/input and 62 public-artifact records; 403 source-side and seven artifact paths remain unclassified. A private historical GCRO record and its exporting module are present in the public module graph, and the record's session-scoped text is present in the public JavaScript; the stricter audit rejects both. This is a critical public isolation finding, not a normal-game accessibility claim. Owner decisions are pending on the June message reveal gate and 50 entries retaining human media-review status; see [inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md). Ten audit tests pass. No gameplay changes were made in this continuation; Blocker B remains OPEN.

Task 01 inventory continuation: the snapshot now contains 787 source/archive/build-input and 62 public artifact records, with 427 and seven respectively still unclassified. Nine audit tests pass and the public build produces a hash-bound module graph, but the release audit remains failed. A raw narrative import under `docs/narrative` requires individual review, as do three generated virtual modules. Scope limitations and each unresolved file are listed in [the inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md). Blocker B remains OPEN; prior counts below are historical.

Latest engineering continuation: compressed journal preference now avoids repeated known oversized uncompressed writes, and the UI warns when the recovery journal cannot be staged until the primary save commits. A mobile browser test verified Back remains clickable with one active incoming banner. The same large V10 checkpoint still produced long tasks, and its post-change replay failed early. Neither change closes Blocker A. Inventory remains 632 files with 564 unclassified; Blocker B remains open. Public bundling succeeded but the release audit failed as intended on those unclassified entries and incomplete review. See [save performance](V12_SAVE_PERFORMANCE_REPORT.md) for measured results and limitations.

Latest checks: full unit suite 138 files / 1,880 tests passed; focused save, queue, public guard and phone tests 33/33 passed; phone interaction browser regression 4/4 passed against compatibility mode; inventory audit tests 6/6 passed; lint passed with three existing React warnings; private build including typecheck passed. On the latest compiled public candidate, six browser tests passed: five sampled media/menu/save-boundary tests and a Chapter 1 playthrough using simulated media-ended events and the public video fallback. These do not verify all cinematic media or exhaustive isolation. Public release audit failed on unclassified entries and incomplete review. Full browser suite, V10/V11 through Scene 50, exhaustive artifact review and human approvals remain unexecuted or incomplete. The earlier post-change long-checkpoint attempt failed and is not counted as a pass.

## Current blocker status — latest continuation

| Blocker | Status | Evidence and remaining work |
| --- | --- | --- |
| A — long V10 save and Scene 23 | OPEN | A continuous authentic V10 replay produced a 5.45 MB Chapter 2 completion checkpoint. Its continuation reached the final Scene 23 exchange but failed on an incoming notification intercepting Back to inbox. Quota exceptions and long main-thread tasks were observed; the earlier timeout remains unexplained. Completion receipts, V10/V11 through Scene 50, data integrity and interruption acceptance remain unverified. See [save performance](V12_SAVE_PERFORMANCE_REPORT.md). |
| B — public content isolation | OPEN | The historical Scene 10 provider is separated, but the new file-level `src`/`public` inventory has 564 unclassified files and does not cover the complete story and generated artifact. Six audit tests pass; the actual public audit rejects unclassified content and incomplete review. See [public isolation](V12_PUBLIC_CONTENT_ISOLATION_REPORT.md) and the [inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md). |

Current continuation: TypeScript passed; the release audit deliberately failed. The previously recorded 1,878 unit tests and historical compatibility run predate the inventory-only changes. Full current regression, public artifact acceptance and private full-game acceptance have not been completed. Later entries in this report preserve the historical sequence of findings; earlier descriptions of the Scene 10 leak refer to builds before the surgical provider separation.

## Implemented in this continuation

- Public Vite builds replace Chapter 2 discussion/recovery/finale engines and the Chapter 3–5 engine with non-advancing public variants; later-chapter states are rejected instead of silently normalized. Private builds use the original engines. Chapter 2 TRACE document titles and Investigation Board data are separately imported from private registries, with empty public variants. Cipher's later identity is omitted from the public identity variant.
- A source/bundle lexical comparison found Chapter 2 strings in the earlier public candidate. After engine separation, the sampled long-literal matches in `chapter2Discussion.ts`, `chapter2Recovery.ts` and `chapter2Finale.ts` fell to zero; this is not an exhaustive spoiler scan. The public bundle still contains a June-related legacy Scene 10 statement in `src/content/scene10Final.ts`. It is explicitly flagged by the artifact audit and remains a release blocker. Other legacy or shared story data may also leak.
- The artifact audit rejects media whose output path and hash do not match the reviewed public inventory, plus known future-story markers, restricted fingerprints, compressed artifacts and source maps. Four audit tests passed. The audit still fails closed because the inventory and content graph are incomplete. Marker scanning cannot prove absence of all protected narrative.
- A public browser test requests four representative Chapter 2/3 and unapproved Chapter 1 media paths and verifies that the response is not the source media. A SPA fallback may return HTML, not a literal 404; this is a sampled direct-URL test, not a complete direct-access audit.
- A 50-row [narrative source matrix](V12_NARRATIVE_AUDIT_MATRIX.md) maps runtime titles to screenplays and marks unaudited branches. It is not a completed creative audit. Scene 10's prior 30 branch-specific replies and saved Send semantics remain in place.

## Narrative, media and human review

The [player-number audit](V12_PLAYER_NUMBER_CONTINUITY_AUDIT.md) distinguishes the unmodified and manipulated exports, Daniel's warning, the reference card and the June Previous Revision. Full character-knowledge and all-branch review across 50 scenes is not complete; source access, custody and some timing still need owner decision. [Scene media matrix](V12_SCENE_MEDIA_MATRIX.md), [media inventory](V12_FULL_MEDIA_INVENTORY.md) and [media QA](V12_MEDIA_QA_REPORT.md) record prior observations. The inventory is not a complete classification of every relevant original. Six embedded MP4 tracks and twelve Sophie MP3s require human listening; their filenames, full-file time ranges, existing automatic transcripts and review questions are listed in the QA report. Metadata and brief playback do not establish sound quality, exact words or lip-sync. No original media was overwritten.

## Regression and target separation

Current checkpoint results are updated below as tests finish. The previous default 270-test suite produced 243 passed, 23 failed and 4 skipped over a 15.2-hour host suspension. Three failures were public-only tests pointed at the private production build; those tests passed separately against the public candidate. Several tests were interrupted by a 14.6-hour suspend and other tests timed out after resumption; do not assume every failure was caused by suspension. That suite predates this continuation's isolation changes. A default suite mixing private and public targets is not evidence that all tests pass. Live cloud tests were skipped; no production migrations were applied.

Existing prior V11 New Game-to-Scene-50 and V10 compatibility browser runs passed before the current public-only separation. They used simulated audio completion; they did not verify every branch or human media quality. Current-build retests are listed below. Alternative-choice full-game and interruption playthroughs, exhaustive branching, network interruption, old save migration, media replay, all live interest and database authorization flows remain incomplete unless explicitly listed as passed.

## Blockers and readiness

1. Known future-story text remains in public JavaScript; the full import graph, old save behavior, modified-state routes and all direct URLs have not been exhaustively verified. No public hosting or distribution.
2. Public media allowlisting and Chapter 1 visual/audio creative approval remain incomplete. Scene 10 MP4s remain excluded; fallback permits progress but is not cinematic acceptance.
3. Human listening, spoken-word/subtitle verification and lip-sync are outstanding for all requested recordings. No 10/10 quality claim.
4. No complete 50-scene, every-branch narrative and NPC-knowledge audit, nor complete mandatory-media inventory, has been performed. The owner must decide unresolved access/custody facts.
5. Complete browser regression, multi-path private playthroughs, cloud-backed interest consent/idempotency and live authorized database checks are not fully validated. Previously distributed builds and caches remain outside this audit.

Private release readiness: **N/A — not release-ready**, because subjective media and complete regression are unresolved. Public soft-launch readiness: **N/A — not release-ready**, because known narrative exposure and the fail-closed inventory gate are critical blockers. Numerical scores are withheld because reviewed denominators and evidence are incomplete.

No deployment, push, APK, monetization or production database change was performed.

## Current checks and results

- `npm ls --depth=0`: passed. `npm run typecheck`: passed. `npm run lint`: passed with three existing React warnings.
- Full unit suite `npm test -- --maxWorkers=2`: 136 files / 1,870 tests passed after an earlier concurrent run timed out in three test files. A separate focused test run for the new public boundaries and board passed 10/10. The failed concurrent run is not erased by the successful rerun.
- `npm run test:public-audit`: 4 tests passed. A prior sandboxed attempt failed with `spawn EPERM`; the same command succeeded with local process permission.
- Final `npm run build:private`: passed. Final `npm run build:public`: build compiled, but the audit failed on a known protected-narrative marker and the incomplete reviewed Chapter 2–5 inventory. The final artifact is unsafe and must not be distributed.
- Final public-candidate browser checks: 4 passed, covering Chapter 1 ending with simulated audio completion and fallback, chapter menu, later-save preservation, and four representative direct media URLs. This is not an exhaustive direct URL or modified-state audit.
- A current private full-game two-test attempt failed both runs: V10 could not find `Open TRACE` after a Chapter 2 transition; V11 timed out waiting for a pending save to finish. The causes are not established. Earlier final-code V10 and V11 playthroughs passed before this continuation's private board refactor. An isolated final-build V10 rerun is in progress at this checkpoint. Do not mark current private release acceptance as passed.
- The interrupted default E2E run ended with 243 passed / 23 failed / 4 skipped, including three wrong-target public tests, four tests interrupted across system suspension, and further timeouts after resumption. The 20 compatibility failures require individual reruns; the full suite has not passed.

## Changes and working tree

The working tree is intentionally uncommitted. Changes from prior user-authorized continuations are preserved. This continuation adds public-only engine/identity/board variants, adjusts the Vite public resolver and legacy TRACE evidence registry, adds artifact-audit markers and a path-and-hash media allowlist, adds boundary tests, updates media and narrative audit documents, and creates this report. Use `git status --short` for the exact current list, including pre-existing uncommitted Scene 10 assets and QA artifacts. No Git reset, commit or push was performed.


### Later verification and save issue

After the Chapter 2 save-status UI change, a focused component test passed: the ending remains visible with “Saving progress…” until queued writes finish. The full unit suite then passed 137 files / 1,871 tests with two workers; lint and typecheck passed, and the private build passed. The earlier full unit attempt under heavy concurrent browser load failed with three timeouts; the successful later run does not erase that result.

A subsequent isolated V10 full-game attempt passed the Chapter 2 transition after waiting for the real save, then failed at the Chapter 3 draft reload checkpoint. An added assertion confirmed the option was selected in the UI, but the persisted IndexedDB save did not yet contain the selected draft before reload. This is a potentially progression-affecting save issue and remains a private-release blocker. A further isolated diagnostic run is in progress; no cause is asserted yet. The preceding V11 run failed while waiting for pending-save persistence. Audio/video verification and exhaustive story coverage remain open.


The isolated V10 retry after the Chapter 2 save-status fix advanced past the Chapter 2 transition but failed at Scene 21: a selected option was visually pressed while the IndexedDB save still had no draft. A test now asserts the persisted draft before reload, preserving the original post-reload assertion. A further isolated run showed the Chapter 2 save overlay remaining visible for more than 30 seconds. The cause is not yet established; this is an unresolved save/progression blocker. A non-sensitive diagnostic records only a journal error type and whether a pending journal exists. The Chapter 2 UI change does not skip `flushGameWrites` or authorize discarding progress.


### Save-journal quota correction under verification

The isolated V10 diagnostic captured `QuotaExceededError` when writing the sessionStorage pending-save journal. A backward-readable `LZ1:` compressed journal fallback was added for quota errors; ordinary JSON journals and the IndexedDB database/key/schema remain unchanged. Decoding is applied before the public later-chapter-save guard. A focused 20-test save/public-guard/UI run passed, including quota fallback and recovery of the compressed pending snapshot. A browser test was added for rejecting a compressed later-chapter journal without modifying it. The V10 full-game rerun against this fix is in progress; no release acceptance is claimed until that and broader interrupted-save/conflict tests succeed. If even the compressed journal cannot fit or storage is unavailable, existing best-effort journal limitations still apply.

Dependency check: `npm audit --omit=dev` reported zero known production vulnerabilities at this checkpoint. Full `npm audit` initially reported five development-tool vulnerabilities (two moderate, two high, one critical). An in-range `npm audit fix --ignore-scripts` updated four transitive packages and removed the critical finding; three development-tool findings remained (two moderate, one high). No forced major upgrade was performed. Audit data and package advisories may change.


### Continuation — 10 December 2026, final checkpoint

The compressed journal plus coalesced save queue passed 24 focused save/guard/ending tests and TypeScript. The V10 full-browser rerun passed the previously failing Chapter 2 transition and persisted-draft checkpoint, but timed out at Scene 23 after 15 minutes while waiting for a UI action. Runtime performance of large saves, synchronous journal compression and complete V10/V11 progression remain unresolved. This is not a full-game pass. No assumption is made that compression alone caused the timeout. The queue and compressed journal changes require additional performance, interrupted-write, conflict and old-save testing before release.

The latest public build compiled but the release audit failed on a known protected narrative marker and the incomplete inventory. Four browser boundary tests passed against the latest candidate, including rejection without modification of a compressed later-chapter pending journal, representative direct media paths and saved later-chapter state. A first attempt to run those tests failed to load a CommonJS named import; the test import was corrected and rerun successfully. These checks do not prove exhaustive spoiler isolation.

### Critical blocker continuation

The latest V10 browser run timed out in Scene 23 at 900 seconds after passing the former Chapter 2 and draft checkpoints. Synthetic compression timing and its limits are recorded in [save performance](V12_SAVE_PERFORMANCE_REPORT.md). The exact known legacy protected string and import path are in [public isolation](V12_PUBLIC_CONTENT_ISOLATION_REPORT.md); the candidate remains rejected. Focused save and public guard tests passed 24/24 and the compressed later-save browser boundary passed; full migration, performance and exhaustive artifact acceptance remain open.

### Surgical blocker continuation

The known `scene10Final.ts` excerpt was removed from the public target by a target-specific module provider and an explicit module-graph guard. Public candidate Chapter 1 and boundary tests passed, but the release audit still fails on incomplete inventory. Historical Scene 10 saves are rejected without modification in this public edition; private history is retained. Blocker B remains OPEN until all protected content and assets are inventoried and the artifact audit passes.

A small seeded Chapter 3 checkpoint passed with browser timing instrumentation; the full-history Scene 23 timeout did not reproduce with that fixture. Aggregate results and limits are in [save performance](V12_SAVE_PERFORMANCE_REPORT.md). No definitive cause or targeted save-performance repair was established in this continuation. Blocker A remains OPEN.

Latest surgical continuation: full Vitest suite passed 138 files / 1,878 tests; private build passed; public target compiled and module guard passed but the unchanged release audit failed because reviewed Chapter 2–5 inventory is incomplete. Existing public candidate tests passed and historical-save preservation passed separately. The targeted protected Scene 10 source no longer enters the public graph. A seeded Chapter 3 test passed, but does not reproduce the large V10 save; neither P0 is closed.

Private historical Scene 10 compatibility browser regression completed: 11/11 tests passed, including three viewport sizes, draft/Send, source inspection and reload.
