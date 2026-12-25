# TheArchive V16 implementation and validation

**NO-GO for staging, production migration or deployment.** Local work only. No hosted changes, paid resources, transfers, release or Git operations that publish changes. The V16 local inventory and four live loopback tests have passed. No production or staging acceptance is implied.

## Scope and evidence

[Pre-change inventory](V16_LOCAL_BASELINE.json) records df0b17721d111a02fca311055b448e0e9e8ca2e8, working tree, 41 migration hashes and 280 test paths. The ten Phase A/B documents were updated. The owner screenshots, earlier test edits and V15.1 backup records are preserved. After interruption the workspace had advanced to c52025f6 with additional unrelated V17 edits. V16 validation concerns the Supabase implementation only. Those later edits are excluded. No new commit or branch was created by this validation.

## Acceptance matrix

| Area | Local evidence | Still required |
|---|---|---|
| C1 | PKCE client, simulated onboarding, reload, logout and return, v15_profile reuse, stable IDs, player refusal, MFA challenge and operator routing | Live provider exchange, expiry and MFA |
| C2 | Fresh and restored SQL, same-request replay, stale revision and owner refusal, pending draft protection, legacy save preservation | Real device sync, hosted latency, quota and account linking |
| C3 | Catalogue for five Greyhaven episodes, registration and archive, separate progress with one identity, incompatible version refusal | Deployed package and real second-device round trip |
| C4 | Individual and bundle payments, replay, revoke, overlap refusal, authorization, scoped grants, tamper refusal | Real Storage, manual reconciliation and release inventory |
| C5 | Admin and owner browser views, player search, owner-only assignment, operator revocation, publication, audit, backend metrics | Real operators and TOTP, large queues and hosted administrative workflows |
| C6 | fixture-north in temporary SQL, versioned packets, authorized ticket and compiled adapter tests | Full synthetic story over live private Storage |

## Changes

| Files | Rationale |
|---|---|
| supabase/migrations/202612230001_v16_platform.sql | One forward migration, no automatic owner assignment or release |
| src/Account.tsx, src/platform/google.ts, src/admin/AdminApp.tsx | Shared session, profile, role routing and order requests |
| src/admin/PlatformConsole.tsx, PlayerManagement.tsx | Operator views, settings, decisions, role controls and confirmation |
| src/platform/manifest.ts, stories.ts, integrations.ts, Library.tsx | Validated manifests, adapters, catalogue and per-story progress |
| src/platform/storageKey.ts, storyService.ts, src/backend/accountScope.ts | Owner/story-scoped drafts, receipt replay and isolated key helper |
| src/game/save.ts, journalCompression.ts | Compatible LZ1 encoder. Existing decoder, story, IDs, recovery cap and saves preserved |
| src/platform/runtime.ts, api/protected-content.mjs, server/protectedDelivery.mjs | Caller tickets, origin, storage path, session and digest validation |
| scripts/prepare-vercel-player.mjs | Fail closed on wrong target, callback configuration or failed readiness |
| scripts/test-v151-preflight.mjs, v16-acceptance.mjs, v16-db-benchmark.mjs, v16-benchmark.mjs | Fresh, historical, synthetic transaction and performance exercises |
| scripts/v16.node.mjs, v16-owner-qa.mjs, v16-portal-smoke.mjs, v16-candidate-check.mjs, src/platform/v16.test.ts | Authorization, launcher, portal, integrity and recovery checks |
| Ten Phase A/B guides, V16_LOCAL_BASELINE.json and this document | Technical references and validation record |

Both separately built entries need VITE_PLATFORM_V16 and a same-origin /admin route. The smoke harness supplies routing locally. Greyhaven keeps V12 playthroughs, PlayerBackend and SyncJournal for compatibility. Additional titles use a primary run in story_saves, v16_save and a versioned pending draft. These write protocols are still distinct. No destructive reset API. See [account flow](AUTHENTICATION_AND_ROLES.md), [admin authority](ADMIN_MANAGEMENT_GUIDE.md), [database map](DATABASE_SCHEMA_MAP.md), [save design](CLOUD_SAVE_ARCHITECTURE.md), [ledger](PAYMENT_AND_ENTITLEMENT_GUIDE.md) and [integration template](NEW_STORY_INTEGRATION_GUIDE.md).

## Migration rehearsal on restored archive

The encrypted archive 20261222T010742Z matched manifest SHA-256 6569dd7bfeb1797e8a24d2dcb7e3df2eb443d47eadac620031de99e9d192d7ff. Four ciphertext and plaintext checksums matched. No fresh live dump. A temporary loopback PostgreSQL 17 instance used SCRAM, restricted local files, placeholder NOLOGIN roles and restored schema ACLs. All 53 table counts and sorted row digests matched before migration. Four absent private bucket rows were created only in the local copy.

| Dependency order | Purpose |
|---|---|
| 35 existing through 202612090004 → 202612120001 → 202612120002 | Episode catalogue and paid delivery |
| 202612160001 → 202612160002 | Profiles, support ID, story and grant scope |
| 202612170001 → 202612170002 | Delivery and runtime boundary. after.sql returned zero findings |
| 202612230001 | V16 roles, receipts, catalogue and ledger. SHA-256 28fe0063f6aa17c873545ce447f399292f48de2c0dabed8a4ceb91f918714c5c |

| Measure | Before | After |
|---|---:|---:|
| Auth users | 6 | 6 |
| Anonymous player profiles | 4 | 4 |
| Displayed Player IDs | 4 | 4 unchanged |
| Cloud saves | 4 | 4 |
| Save receipts | 11 | 11 |
| Player entitlements | 0 | 0 |
| New payment ledger | absent | 0 |

Fourteen preservation groups and provenance matched. No invalid player links, orphan saves, unmatched receipts, unscoped playthroughs or grants. The four new tables have RLS. Empty prior commerce data cannot prove a populated payment migration. Synthetic tests supply separate evidence. Readiness was false for testing, true inside a local publication transaction and false after rollback. The temporary cluster stopped and was removed. The original archives remain intact.

### Anonymous recovery

The two Google identities without profiles cannot be paired with the four anonymous saves by inference. A different synthetic Google subject could not retrieve the original playthrough. Modeling a provider upgrade on the same synthetic subject preserved the ID, save and revision, then rolled back. No real OAuth link was performed. Require original session proof, verified linked identity on the same subject and explicit consent. Reject claims by email, name, Player ID or progress. Preserve the anonymous route. A missing session can prevent recovery even if data survives.

The rehearsal covers public, auth, storage and supabase_migrations. Hosted configuration, object bytes, provider secrets, PITR and newer writes are outside this proof. Local decryption depends on the Windows identity. Never restore over an active database. See [backup record](V151_BACKUP_READINESS_20261221.md).


## Performance

Windows, median of three measured iterations after warm-up. Times in ms. Other tests ran concurrently. Synchronous Node encoder wall time approximates blocking in that process. Input is UTF-8 JSON, output is UTF-16 bytes before the journal prefix. Each comparison asserts identical compressed bytes and full decode.

| State | Input → encoded bytes | Serialize | Old → new compression | Decode + parse | Heap + buffer delta |
|---|---:|---:|---:|---:|---:|
| Episode 1 | 2,397 → 1,456 | 0.01 | 0.87 → 0.71 | 0.36 | 0.43 MB |
| Episode 3 | 363,919 → 92,050 | 1.50 | 102.80 → 39.44 | 20.36 | 7.24 MB |
| Episode 5 | 515,592 → 132,618 | 2.48 | 183.36 → 40.76 | 28.05 | 8.79 MB |
| Historical | 5,450,875 → 892,900 | 38.35 | 2,975.00 → 1,077.82 | 401.27 | 29.14 MB |

Heap deltas are GC-sensitive allocation samples. Earlier lower-load comparison for the largest input was 1,503.04 → 411.69 ms. Long synchronous writes remain possible. Chrome on a 5,055,491-byte V10 checkpoint measured normal/interrupted loads of 4,969/4,829 ms, Send persistence of 821/760 ms, journal maximum 5/5 ms, longest tasks 1,299/1,350 ms and zero quota exceptions. Long tasks cannot be attributed solely to compression.

The local PGlite benchmark wrapped the same checkpoints in an additional-story snapshot. It compared v15_write_save to v16_save and used v15_read_save. It does not measure hosted network latency.

| State | Write V15 → V16 ms | Read V15 → V16 ms |
|---|---:|---:|
| Early | 1.19 → 2.74 | 0.78 → 0.80 |
| Mid | 13.29 → 16.11 | 10.35 → 9.84 |
| Late | 17.33 → 20.81 | 15.49 → 11.11 |
| Historical | 168.37 → 288.24 | 129.10 → 186.43 |

Reusing one UTF-8 serialization reduced the observed V16 historical write from 548.52 to 288.24 ms in different runs under varying load. Integrity and receipt processing still carry a cost. Keep these checks. Measure mobile memory, hosted latency and conflict behavior over two real devices before release.

## Regression and security · original baseline before local follow-up

- V16 TypeScript and lint passed. Standalone, public and admin builds passed. Standalone and QA outputs contain private content.
- First Vitest run passed 1,965 tests in 156 files, but one new suite failed collection due to stories → integrations → runtime → accountScope loading stories too early. Moving the key helper to storageKey removed the cycle. Final run passed all 1,970 tests across 157 files. The excluded dist-ssr directory contains historical build copies.
- Node tests passed 18/18, including preflight and delivery. The supplemental local check found 19 application modules, 71 static outputs and all 61 protected objects intact without private hash matches in public output. It distinguishes SDK prefix literals from secret-shaped values. The original V15.1 audit correctly rejected changed V16 bytes. See the separate V16 verification below. Source, chunk, virtual helper and graph hashes differ from the V15.1 approval inventory. No release pins were changed to force acceptance.
- Fresh and legacy SQL exercises passed. The synthetic player search needed the existing zero-valued unrestricted filters. The owner parameter was bound to the simulated subject without granting schema permissions to clients.
- Player, admin and owner smoke passed on Chrome with network requests intercepted. Initial naming, re-login, identity, role-specific view and player refusal at direct admin entry were exercised. The launcher used the installed Chrome channel after bundled Chromium was unavailable. Private owner QA returned 403 without session, 303 at login and 200 with session. All five original checkpoint hashes matched. This tests the preserved private launcher.
- Browser E2E uses repository default modes and intercepted public APIs. Flag-enabled V16 browser tests were separate. Power requests were process-scoped, with cleanup in finally and no permanent system changes.

### Local V16 follow-up · 24 December 2026

**Official V16 inventory passed for the isolated public-soft-launch artifact.** The versioned [inventory](V16_INVENTORY.json) records 927 inputs, 71 public outputs, 69 dependencies, three virtual modules and 61 protected objects. Its SHA-256 is 7c19adcc3cb0f8e31d2040ed83a7a6f4526b959c175a04b590cf5287eb02d1dd. Graph SHA-256 is 97551b0a10478049c5a525bb0d570a9c8dc446a5530afcabda54ee4bf30a5b0f. All 61 private asset hashes, both private manifests, package integrities and dependency file hashes match the prior record. The HTML and three JS output hashes changed. The only newly classified public source modules are google, integrations, manifest, storageKey and storyService. Admin, encoder and test code stay outside the player graph. Existing public media checks and protected narrative checks remain effective. A changed index and an unexpected object both failed the audit as expected.

Run node validation/v16/run-audit.mjs against the frozen V16 checkout. The approval is limited to the local fixture configuration. Hostname and public key are build inputs. Any different production build needs a separate review. The V15.1 and V17 release guards were left untouched. No Vercel or production deployment approval was issued.

### Live Supabase tests · 4/4 current flow

| Case | Result | Observed behavior |
|---|---|---|
| Anonymous access token rate limit | PASS | Real signup with a controlled 429 on refresh. Session retained. |
| Registration and accelerated clock | PASS | Anonymous Auth and live registration RPC with an IndexedDB request record. |
| Existing V11 save | PASS | New synthetic owner registration and retained delivered progress verified against the server. |
| Current Chapter 01 | PASS | Daniel’s Notes and timeline evidence, explicit choices, server chapter receipt, remote completed state with matching request ID, reload and continue. |

The four-case run took 4.2 minutes, with 4 synthetic Auth users, 4 player profiles, 3 persisted saves and 89 save receipts. The first attempt at the original V12 suite passed 3/4. Its Chapter 01 test requested historical V11 TRACE during a current New Game. It was split into a current-path test and a separate historical regression. The current path uses the existing full Episode 1 helper. The historical test retains TRACE completion, media, save and security assertions. An intermediate repeat also hit two New Game readiness failures. Neither reproduced on the final current run, without increasing timeouts.

The isolated stack ran PostgreSQL 17, Supabase Auth v2.200.0 and PostgREST 16.8, with a loopback-only routing proxy. GoTrue was compiled on Windows using the default listener instead of the Unix SO_REUSEPORT callback. Auth and database logic were unchanged. The runner creates a fresh SCRAM cluster, applies 17 foundation versions without tester-data changes, six V15.1 migrations and one V16 migration. It creates only synthetic records. The tests exercise real local Auth and REST. The refresh error is simulated and signup expiry metadata is adjusted for the accelerated browser clock. The server still validates the signed token. Storage schema fixtures supply SQL dependencies. No live Storage service, Google OAuth, TOTP, hosted latency or real cross-device test is claimed. See [validation notes](../validation/v16/README.md).

### Phase E plan · not executed

1. Verify hosted-only service behavior separately and re-run all checks on the intended release bytes. Verify admin route isolation and Google callback settings independently.
2. Obtain separate owner approval for the specific staging target, backup window and rollback authority. Do not apply this sequence to an existing environment without that approval.
3. Compare a new backup and restore, rehearse ordered migrations, confirm RLS, grants and private policies, then exercise two synthetic players, an operator and an owner. Reconcile payments, revocations and interrupted saves. No real ownership transfer.
4. Stop on drift, missing receipts, changed IDs, role bypass, unauthorized content, save loss or a failed release check. Preserve evidence and follow the [recovery runbook](DEPLOYMENT_AND_RECOVERY_RUNBOOK.md). Production requires a later separate decision.


## Final browser regression · 24 December 2026

| Group | Passed | Failed | Skipped |
|---|---:|---:|---:|
| Complete 317-case run, 51.4 minutes | 303 | 4 | 10 |
| Repeated protected resumes, 40.1 seconds | 4 | 0 | 0 |
| Six opt-in cases, earlier V16 isolated run, 22 minutes | 6 | 0 | 0 |
| Unique cases across the runs | **313** | **0 unresolved** | **4 live pending** |

The original 23 December log stopped after starting case 308. Its counts are excluded. The repeat used a separate c52025f6 export with the V16 lockfile and local installed dependencies matched by version and lockfile integrity fields. The npm cache was incomplete and the registry certificate was unverifiable. No TLS checks were bypassed. Archive newline conversion triggered the reviewed SVG check before launch. Files differing only by newline format were restored to the local byte convention. No gameplay changes or assertion adjustments. The four-worker run used the repository Chrome setup, synthetic public API interception and loopback services. Local logs under dist-ssr are v16-complete.log, v16-resume.log and v16-opt.log. The 313 total combines runs, not a single all-green run.

**First-run failures in the complete run.** Protected resume for chapters 2, 3, 4 and 5 each failed at v151-runtime.spec.ts line 16 with ENOENT before gameplay because the Git export omitted ignored qa-entries JSON fixtures. Verified five checkpoint and 61 private object hashes against the existing manifests and supplied the fixtures only to the isolated test workspace. All four then passed on the same public build with one worker. Classify each as test environment setup. Future jobs should verify ignored fixtures before starting Playwright.

**Earlier interrupted run.** All eight earlier failures passed in the frozen run. act-i-final and main-menu timed out waiting for OPEN-S03-C07 and TA-S02-V8-C10 respectively. chapter2-reunion lost its page context during navigation. Two foundation cases, both light and dark maps-bulletin cases and master-case-file hit the test deadline during clicks. Several snapshots showed the phone lock screen instead of the expected conversation. These are consistent with timing or reload instability on the development server during concurrent work. There is no isolated proof that one mechanism caused all eight. Retain the tests unchanged and avoid editing the checkout during regression.

**Skip disposition.** The six opt-in tests covered two authentic long Chapter 3 continuations, two large V10 save cases including an interrupted draft, and V10 and V11 historical Chapter 2 checkpoint capture. All six passed with their opt-in flags. The four remaining scenarios were subsequently exercised locally as described above. The original 317-case invocation is reported unchanged. The two complete 50-scene paths, fresh and migrated V10, and V10/V11 continuity through reopening IndexedDB and the historical ending passed in the complete run.


### Private owner acceptance regression

The separate Chrome owner suite on the preserved 151-qa artifact passed 4/6. Checkpoint 1 expected “Okay, adding you now.”, which was absent from that older compiled JavaScript. Checkpoint 4 timed out waiting for its first choice in the reveal helper. That symptom alone does not establish whether timing or old content caused it. Rebuilding the isolated c52025f6 private-qa entry with VITE_OWNER_PREVIEW=true and cloud registration disabled restored the expected line. The same six browser tests then passed in 7.2 minutes, including all five chapter entries and isolation/restart. No dialogue edits, timeout increases or checkpoint changes were used. The old launcher installation was not replaced. Use the isolated V16 build for subsequent V16 assessment. These six checks are outside the 317-case denominator. Logs are dist-ssr/v16-owner.log and dist-ssr/v16-owner-new.log.


## Final local decision

The four current-path live cases passed together in 4.2 minutes. The additional historical V11 regression passed in a separate two-minute run after the local proxy explicitly allowed the authorization header. PostgreSQL confirmed one completed historical save and the read RPC returned HTTP 200. A subsequent combined repeat was interrupted before execution could be confirmed. The separate successful runs provide the recorded evidence. The V16 inventory passed its positive and negative checks. Phase E awaits separate owner approval.
