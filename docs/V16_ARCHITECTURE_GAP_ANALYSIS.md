# V16 decision memo · Phase A audit and Phase B roadmap

## V16 local implementation · 23 December 2026

The local branch now contains implementations for the six areas. The earlier gap matrix remains the Phase B baseline. Remaining gates include real disposable Auth/REST and Storage, deployment inventory review, MFA and operator bootstrap, legacy identity proof, performance under hosted load and repeatability of the browser regression. No stage or release is approved.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


**Recommend retaining one Supabase platform. NO-GO for deployment, production migration or adding a live second story.** The existing platform has useful building blocks, but account recovery, catalog policy, delivery, saves and commerce are incomplete. There is no evidence-based reason to replace the engine or open a new backend per story.

Read the [component decisions](THEARCHIVE_MASTER_ARCHITECTURE.md), [schema map](DATABASE_SCHEMA_MAP.md) and [V15.1 recovery evidence](V151_BACKUP_READINESS_20261221.md) together. Production at the last verified snapshot and the repository are different baselines. SQL in a file, mocked OAuth and a successful build are not proof of a hosted feature.

## Findings and priorities

| Priority | Existing evidence | Required decision or development | Impact and acceptance |
|---|---|---|---|
| P0 login | Account.tsx calls v15_profile. Production lacks it. V14 creates a row on demand | Keep v15_profile behind the six-version gate. Verify Google callback and grant prerequisites | No new V16 profile table. Require two independent verified Google users, repeat sign-in and no duplicate ID |
| P0 historical ownership | Four anonymous saves, two non-anonymous users without profiles. Google store and legacy anonymous session are separate | Owner accepts preservation-only policy or authorizes a secure upgrade design. No inferred mapping | Four of four saves and displayed IDs preserved. Zero unauthorized claims under expired, interrupted, concurrent and different-account tests |
| P0 environment | Only protected production and staging projects observed. No disposable hosted Auth stack | Approve isolated provider environment and reversible test harness | Run all four live tests with synthetic data. Never direct them to an existing owner project |
| P0 content boundary | v15_entitled accepts testing or published and grants free episodes within that status. v151_runtime accepts testing Greyhaven, while paid delivery checks publication. Library uses a static intersection | Define explicit server audience for testing. Use same release eligibility decision for catalog, ticket, runtime and save access. Preserve grandfathered access where approved | Reject draft/QA/private content for ordinary accounts, including direct requests. No assumption of a confirmed production exposure |
| P0 Storage | Five pilot objects previously backed up in chapter-02. V15.1 expects five private buckets and 61 manifest entries | Reconcile physical inventory and digest set before promotion. Rehearse private object restoration | Every protected object accounted for, wrong-owner and wrong-story access denied, zero public paid bytes |
| P0 operator | Password/MFA and service overview differ from Google player flow. SQL admin gates and proposed column grants require verification | Approve least-privilege matrix and verified owner bootstrap. Keep MFA | Deny unauthorized UI, API and SQL operations separately. Zero client-maintained roles |
| P1 saves | Greyhaven has receipts. story_saves uses owner/story only and v15_write_save returns revision or conflict | Introduce adapter first. Design run slots and replay protocol before more save writers | Replay same request returns identical receipt. One winner for two writes, no cross-run reset |
| P1 catalog | Hardcoded Greyhaven, static front card, testing visibility, one progress position | Consolidate release metadata and case summaries. Separate public metadata from signed payload | Two synthetic catalog entries, correct availability, progress, purchase-only and archived states |
| P1 runtime | Runtime request, authorized path, episode preparation, game store and scopedKey assume Greyhaven | Versioned adapter and server allowlist with deterministic integrity checks | No changes to Greyhaven narrative. Unsupported manifests and content downgrades denied |
| P1 commerce | Manual grants and admin reference exist, no verified order or settlement ledger | Design immutable product and payment records with per-source allocations | Duplicate, race, refund, mixed bundle and cross-story tests pass before accepting money |
| P1 performance | Historical multi-MB writes spend substantial CPU in compression | Profile and set reference-device SLO before changing runtime. Keep crash-recovery invariants | Three consecutive unattended-free reference runs, unchanged hashes, no quota failure, no timeout-only waivers |
| P2 operations | Existing analytics and config are Greyhaven-oriented | Minimize event fields, scope by run/version and separate global from story settings | Zero PII, save payloads or secrets in operational logs. Versioned config rollback test passes |

## Phased plan and dependencies

**A and B delivered.** Schema and code audit, target interfaces, security review, integration template and gate definitions only. No V16 migrations authored. A design template is not evidence of a running second story.

**C1 after explicit approval, platform team.** Keep the existing public entry, navigation and Greyhaven engine. Prove immutable identity and owner scope at the session boundary. Document the lost-session outcome. Recover known V15.1 regressions and add deny-by-default tests. Validate a manifest parser and adapter against local fixtures before touching hosted data. No migration required for this first adapter exercise.

**C2 after separate schema review, backend team.** Resolve publication and operator policy first. Introduce only missing scoped episode/version and run/receipt keys, then commerce allocations. Use additive changes with compatibility views or wrappers, collision reports and reversible read switches. Do not widen the five-chapter constraints or remove the story checks without an audited reader/writer inventory. Keep the six existing files intact and ordered ahead of any dependent additions. Payment data requires a separate reconciliation plan. Do not assert an exact new migration count before design approval.

**C3 after C1 and C2, application team.** Connect data-driven Home, My Cases, Profile and operator surfaces, including role-gated commands, upload verification, payment review and access history. Demonstrate the synthetic story only on disposable infrastructure. No real Apartment 308 content.

**D after local implementation, QA and database leads.** Run a fresh and upgraded disposable environment. Compare direct database truth with UI, API and receipt observations. Save evidence by build, SQL version and test run. Test cross-device on distinct clients as well as two browser contexts. Verify actual operator login and OAuth recovery. Never run outbound email, payments or real user actions during restore.

**E requires separate staging approval.** Preserve staging records. Require a reviewed target diff, fresh staging recovery point and named synthetic accounts. **F** is a release decision with unresolved blockers, rollback availability and owner sign-off recorded. **G requires new explicit production authorization** for the exact migration set, uploads and deployment. No phase implies permission for the next.

## Acceptance scorecard

Use all gates rather than an unverified 10/10 rating. No release on a missing mandatory gate. Mark waived diagnostics separately with dated owner acceptance.

| Gate | Minimum evidence | Status at audit |
|---|---|---|
| Identity | Two Google users, one stable ID each, logout, refresh, recovery, expired session and simultaneous callbacks | Synthetic and SQL evidence only |
| Ownership | All four existing records unchanged plus secure linking rehearsal or separately accepted preservation decision | Data integrity verified, owner decision open |
| Multi-story | Two stories Ã— two accounts Ã— two runs Ã— two slots, all unaffected digests identical after writes and resets | Design only |
| Delivery | Episode 1 free, four paid episodes denied without ownership and trusted progress, archived/draft denied, ticket expiry and integrity checked | Local tests and source review, hosted gap |
| Administration | Player, analyst, admin, owner and inactive identities tested on portal, API and RPC with MFA | Local controls only |
| Payments | Concurrent approval, replay, rejection, refund and bundle overlap with exact ledger and grant count | Proposed |
| Reliability | Clean first runs for all 50 scenes, V10/V11, large saves and recovery. Report retries, skips and suspension separately | See current test appendix |
| Security | Typecheck, lint, all unit tests, public audit and QA isolation. Five checkpoint hashes. No privileged data in public artifacts | Local evidence, repeat on release candidate |
| Recovery | Fresh synchronized encrypted database and Storage export, independent restore, zero unexplained drift and postflight findings | Historical restore verified. Fresh release backup pending |
| Governance | Explicit owner acceptance, recovery policy, privileged role map, staging and production approvals | Pending |

## Decisions requested before implementation

1. Confirm preservation-only treatment for unverifiable saves or separately authorize a tested same-subject linking pilot.
2. Specify the approved disposable Auth/Storage target and cost ceiling. No existing project is eligible.
3. Decide testing audiences, archived purchaser rights, operator bootstrap and full-bundle coverage for future episodes.
4. Approve the first local implementation slice only after reviewing this audit. This does not authorize public deployment.

## Current V15.1 test appendix

The [readiness report](V151_BACKUP_READINESS_20261221.md) separates the earlier 13 incidents from the latest run. Of 317 cases the latest default run passed 306, failed one around sleep and skipped ten. Six optional diagnostics also ran. Across attempts 309 passed on first execution, four passed only on retry, four live tests remain pending. No persistent functional failure was observed among exercised cases. Two historical routes required measured test-budget changes and still show multi-second main-thread work. Do not equate completion with acceptable latency. All V15.1 test edits and invocations predate the V16 instruction. The last interrupted-run retry finished during the audit. No V16 implementation or live demonstration was performed.
