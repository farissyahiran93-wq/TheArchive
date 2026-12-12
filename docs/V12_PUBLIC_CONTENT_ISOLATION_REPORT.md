# V12 public content isolation — NOT RELEASE-READY

## Latest inventory continuation

The current snapshot has 353 unclassified source/archive/input files, five unclassified public artifacts and three unresolved generated virtual modules. Historical Bulletin-route sources and their GCRO record are classified PRIVATE and still appear in the observed public graph; the session-scoped GCRO text is also present in the generated JavaScript. The audit rejects these findings. Individually inspected stylesheets and non-narrative utilities were marked shared only with exact hashes and observed presence in both build graphs. This is not a completed classification review and does not establish release readiness. See [inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md).

## Current Chapter 1 authority clarification

The current [Chapter 1 canonical flow](CHAPTER_1_CANONICAL_FLOW.md) explicitly authorizes the incomplete June fragment at Scene 5 after V11 TRACE Level 1. This supersedes the earlier open question below about whether that fragment is allowed at that checkpoint; the mixed modules and their guards still require technical review. Do not treat earlier June guidance as requiring the owner to approve this already-authorized checkpoint again.

## Subsequent Task 01 review

The GCRO raw source and `src/content/gcroExport.ts` are now classified PRIVATE: the historical authored record is explicitly limited to its originating request session, and the module exposes the complete record. The literal session-scoping text is present in the current public JavaScript bundle. The audit now rejects both private graph dependencies and the embedded marker. This is a confirmed inclusion of a private historical record under the current classification; it does not claim that the player can reach it through the normal Chapter 1 interface. No gameplay or provider changes were made in this inventory-only task.

Five further inspected Chapter 2–3 content sources and the other inspected Chapter 2 narrative modules are now classified private. The public bundle also contains a June Ellis message from a mixed recovery source; its public Chapter 1 reveal authority requires owner confirmation, so the mixed sources remain unclassified. Six hash-matched future-character portraits are private pending separate human media review. The latest counts and every unresolved file are in [the inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md); the earlier counts below are historical.

## Task 01 inventory continuation

The expanded snapshot records 787 source/archive/build-input paths and 62 public artifact paths; 427 source-side paths and seven artifacts remain unclassified. The source and output totals can include two paths for the same asset. Three generated virtual modules also require review. See [the inventory summary](V12_CONTENT_INVENTORY_SUMMARY.md) for every unresolved path and its reason. Test-framework imports, observed graph exclusion and inspected private screenplay/registry contents support the new conservative classifications; the original media allowlist remains unchanged.

The public build records its module graph outside the candidate and hashes final written chunks. The audit checks the graph against those chunks, rejects unclassified/private/excluded/missing modules and requires every JavaScript artifact to have a graph entry. It identified an actual `docs/narrative/phase-02/assets/GCRO-EXP-20261008-041.txt` raw import; this source remains unclassified and is not asserted to be a confirmed leak. There were no graph/chunk hash mismatches in the final audit. The build compiles and the audit still fails on unresolved source, artifacts, generated modules and the existing incomplete-review gate. No release approval is implied.

## Inventory continuation — 10 December 2026

**Current status: OPEN.** The file-level [inventory](V12_CONTENT_INVENTORY.json) covers 632 files in `src` and `public`: 43 public, 12 private, 13 shared, and 564 unclassified. Its [summary](V12_CONTENT_INVENTORY_SUMMARY.md) explains the restricted scope and classifications. The audit now checks each discovered file against the inventory and its SHA-256 and rejects missing, changed, newly discovered, or unclassified entries. Six audit tests passed, including unclassified-content rejection and discovery of a newly introduced source file. The separate unconditional incomplete-review gate remains enabled. This discovery is not a reviewed per-entry narrative inventory or proof of complete artifact isolation; source archives, generated outputs, dependency graph details and human approvals remain outstanding. The public audit currently fails on unclassified content and incomplete review. Do not distribute the candidate.

10 December 2026. The public candidate is not approved for distribution. `npm run build:public` compiles but fails the release audit on a protected narrative marker and incomplete reviewed Chapter 2–5 inventory.

## Confirmed leakage and import chain

`src/content/scene10Final.ts` contains a legacy Scene 10 investigation option speculating about June Ellis. The marker `GH-PN-BOX-03 must contain June Ellis` occurs in the generated `dist-ssr/public-soft-launch-candidate/assets/index-BiLgCtnp.js` from the latest build. This is source evidence, not a claim that all other private data has been found. It is imported by `src/content/sourceInvestigations.ts` into `src/content/actIRegistry.ts` and `src/game/sceneLibrary.ts`, and directly by `src/game/scene10Config.ts` and `src/ui/InventorySheet.tsx`. These feed shared narrative/compatibility and UI dependencies reachable from `src/main.tsx` via the application/store. The legacy scene is present for historical save compatibility, while current Chapter 1 uses another route. A safe fix needs a public-specific content graph and explicit handling of historical saves; removing a marker, hiding a control, or editing the historical manuscript is not content separation.

## Existing protections and limits

The Vite public build uses a hash-checked public asset allowlist and build-time substitutes for several Chapter 2–5 engines, screenplays and later identity data. The artifact audit rejects unauthorized media paths/hashes, known protected strings, source maps and compressed artifacts, and always rejects an incomplete reviewed inventory. Four direct-URL/menu/save-boundary checks passed on the latest candidate, including a compressed later-chapter journal. This sampled coverage is not proof of exhaustive isolation. Earlier sampled long-string matches from three Chapter 2 engines were reduced to zero; source maps, dynamic data, future evidence, existing deployments and all private media have not been exhaustively reviewed. Unreviewed media remains excluded; Scene 10 videos still need human audio/privacy approval.

The asset/narrative inventory and public import graph remain incomplete, so do not remove the unconditional failure. The [narrative matrix](V12_NARRATIVE_AUDIT_MATRIX.md), [media inventory](V12_FULL_MEDIA_INVENTORY.md) and [closure report](V12_FINAL_RELEASE_CLOSURE_REPORT.md) are incomplete review aids, not release approval. Private full-game sources and media are preserved.


## Surgical continuation — 10 December 2026

**Blocker B remains OPEN.** The confirmed `scene10Final.ts` excerpt is now absent from the new public JavaScript candidate. The public resolver substitutes `src/content/scene10Final.public.ts` for all three known importers (`sourceInvestigations.ts`, `scene10Config.ts`, `InventorySheet.tsx`), and a build-time chunk-module guard errors if the original file enters the public graph. This is removal of the historical story module from that target, not string replacement or obfuscation. Private builds retain the original manuscript. The public build rejects saved historical `chapter1.inventorySheet` state before normalization and retains the raw save for backup; this is a deliberate compatibility limitation of the public candidate, not a migration. A unit test and public browser test verified the supplied historical fixture remains unchanged. Additional unusual/corrupt historical states still need review.

The public candidate rebuilt successfully through bundling and the graph guard, then the unchanged fail-closed artifact audit rejected the incomplete reviewed Chapter 2–5 inventory. The previous protected marker was absent. Five public browser tests passed on the rebuilt candidate: four boundary checks and Chapter 1 completion with simulated audio endings; the additional historical-save browser check passed in a separate run. Public Scene 10 video is still excluded pending approval, so cinematic acceptance is not complete. Private build succeeded; historical-route browser regression is being run. This is not proof that every protected item is absent: inventory and exhaustive import/artifact audit remain incomplete.

Private historical Scene 10 compatibility browser regression completed: 11/11 tests passed, including three viewport sizes, draft/Send, source inspection and reload.
