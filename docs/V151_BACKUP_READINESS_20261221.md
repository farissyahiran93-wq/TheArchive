# TheArchive V15.1 | Updated readiness decision Ã¢â‚¬Â¢ 22 December 2026 UTC

**NO-GO for production.** This supersedes the earlier failed dump and unknown counts recorded below. The owner authorized privileged inspection, export and isolated rehearsal only. No production migration or subscription, player, entitlement, Storage or staging change. Production remains at 35 migrations. The profile issue remains live.

## Final review â€¢ 23 December 2026 UTC

**NO-GO.** V15.1 will not automatically reconnect four anonymous saves to Google. Existing data survived rehearsal, but preservation alone does not prove access. No actual account pairing was attempted. Baseline production reference pekrbzxfcxtcrdpvvxaw, version 202612090004 (35 migrations), frontend df0b17721d111a02fca311055b448e0e9e8ca2e8 at last verification. No production or staging changes.

## Legacy account ownership

1. src/backend/playerBackend.ts creates an anonymous Supabase session only on an allowed first registration. It persists and refreshes that session via the SDK in browser storage under a project-specific key. A missing session on the public shell fails closed. startGame checks an expected subject before issuing v12_start_game. Never create a new anonymous identity to stand in for an existing player.
2. public.players.auth_user_id is unique and references auth.users. Legacy public_player_id is a database identity. The release adds support_id using the original GH- number, preserving digits. v14_profile inserts by auth.uid() with conflict handling. A second login with the same UUID does not create a duplicate. A different UUID may legitimately create a separate profile. No migration infers ownership.
3. v12_read_save requires the active authenticated owner of the supplied playthrough. Player, playthrough, receipts and revision must agree. A browser IndexedDB save, screenshot, displayed number, name, progress, email or device alone proves no entitlement to a remote row. Zero orphans in rehearsal. No evidence connecting either Google user to any one of the four anonymous owners.
4. src/Account.tsx uses PKCE signInWithOAuth and a distinct greyhaven-google-v14 session store. It does not call linkIdentity. The shell requires verified Google claims. Deployment can leave the old key available on the same origin and browser profile, but the current Google flow does not upgrade it. A new domain, cleared browser data, logout or expired refresh credentials can leave no recoverable original session. Never clear, export to another origin or log refresh tokens.
5. The [Supabase anonymous sign-in guide](https://supabase.com/docs/guides/auth/auth-anonymous) describes upgrading via identity linking. [Manual linking](https://supabase.com/docs/guides/auth/auth-identity-linking) needs provider support and configuration. No such setting was enabled here. No Google account is presumed unclaimed.

### Preservation proposal requiring separate approval

Keep legacy ownership and existing save rows immutable. On the original secure origin, verify the original subject with Auth on the server. If unavailable, retain the old save and deny claims. With valid owner consent, preflight a disposable identity first. Use the SDK linking flow only for an unclaimed Google identity with manual linking enabled. Use short-lived single-use state bound to owner UUID and browser, serialize conflicting attempts, reject stale callbacks, and verify the same server-side subject plus linked Google identity before resuming. Recheck original support ID, save revisions, receipts, payment references and grants before any new writes. An interrupted attempt must recheck provider state instead of blindly linking again. A previously linked Google account, different UUID or competing callback must stop with no transfer. Any separate account merger requires a new design, proof of both accounts, audit and owner approval. No auto-merge or manual remapping by identifiers.

### Isolated checks and missing live coverage

scripts/test-v151-preflight.mjs now exercises cross-owner denial for a known playthrough, same-UUID simulated Google upgrade, repeated profile calls, preserved player count, save and revision. Both PGlite rehearsals passed. This tests the database outcome under synthetic claims, not a provider linking exchange. Synthetic grant checks passed using --fresh --review-admin-select, including restricted admin columns and denied player reads. Proposed column grants remain outside the six migrations. No external payment records were available. New and returning Google UI, two-browser sync, entitlement gates and authorization mocks are not live provider tests.

Only the excluded production and staging projects were listed. Docker and Podman were unavailable, and no working WSL distribution or isolated Auth + PostgREST stack was identified. No new paid or hosted project created. PostgreSQL alone cannot serve these browser tests. Four live cases remain blocked. None requires production specifically. Never run them against either existing project.

- v12-live-auth-rate tests anonymous token refresh under HTTP 429.
- v12-live-chapter1 tests signup, chapter progression and remote persistence.
- v12-live-existing-save tests local progress registration and remote ownership.
- v12-live-diagnostic tests registration and clock behavior.

Run with a clean disposable backend containing only synthetic accounts, verified migrations and anonymous signup. Set V12_LIVE_TEST=1, VITE_SUPABASE_URL, a disposable publishable key in VITE_SUPABASE_ANON_KEY and QA_DISPOSABLE_ORIGIN equal to that exact origin, no supplied release directory. Use a fresh private checkout without .env.local or existing diagnostic files. Run npm run test:e2e -- --project=production --workers=1 v12-live. Require login/logout, refresh, second device, expired or interrupted linking, concurrent attempts, denial of arbitrary claims, existing Google conflicts, admin MFA, sandbox payment approval, duplicate event, unlock and revoke tests before release. No real charge.

## Test changes and diagnostic evidence

- tests/e2e/v12-checkpoint-capture.spec.ts now targets trace-history, like chapter1-release-continuity. Its actual endpoint is the Chapter 2 capture. New-game production intentionally presents Daniel's Notes and Activity Timeline, verified by the V13 suite. Waiting for historical Cipher choices there was a harness mismatch. The original V10/V11 TRACE checks, wave audio, receipts and Send assertions remain intact. V13 migration tests still target production. V10 and V11 historical cases passed first attempt after correction, producing 4,797,195 and 4,809,260 byte fixture snapshots.
- tests/e2e/isolated-live-backend.ts and four v12-live specs replace production-specific response checks and token lookups with the selected origin. Reject both long-lived targets, require separate explicit origin confirmation, block other browser origins and refuse supplied builds. Offline allow/deny checks passed. No real secrets or accounts used.
- tests/e2e/chapter3-playthrough.ts records scene timings, pending journal size, requests and errors for long tests only. tests/e2e/v12-chapter2-resume-helper.ts and the long Chapter 3 path check Send readiness within 15s before allowing 45s for synchronous work after input. The 900s baseline budget gains 240s only per newly reached scene after Scene 21. This reflects measured 157â€“200s per scene on multi-MB saves. No extension for a stalled first scene. Normal routes retain original limits. This is a diagnostic timing accommodation, not a performance improvement.
- Temporary CPU probe removed after capture. In dist-ssr/diag.log, _compress accounts for 7,388 of 8,726 samples (84.7%). src/game/save.ts serializes and synchronously compresses large journals at 4,500,000 characters or after fallback. Playwright traces in dist-ssr/diag-results and dist-ssr/long-final show the Send button resolved and a click completed while waiting for navigation or stalled in click processing. The diagnostic trace contained 29 localhost network records without HTTP errors. One aborted media request, no demonstrated external dependency. No quota errors. Controlled scenes 21â€“26 advanced with pending journal sizes around 446â€“454k and no tracked outstanding requests at scene boundaries. These observations implicate CPU and save workload. They do not prove a lost transaction or an infinite dialogue loop. Do not disable journaling. Require latency profiling on target hardware and separate review before runtime changes.
- Windows SetThreadExecutionState was requested for each long batch and released in finally. No power plan was modified. The request cannot prevent an explicit suspension. Windows recorded sleep transitions at 09:37:58 UTC on Dec 22 and resume activity at 00:10:07 UTC Dec 23. The failing V11 error artifact was written at 00:10:07. The long tests recorded 53,288 seconds elapsed and ERR_NETWORK_IO_SUSPENDED respectively. Count these as interrupted attempts, not stable passes.

## Final V15.1 execution evidence available at the V16 audit

- TypeScript, lint, production public build, matching public graph audit, 1,965 unit tests and 16 security/preflight tests passed. Owner launcher denied a request without a session, authenticated locally and returned all five checkpoints matching approved digests. No real account login inferred.
- Default full run in dist-ssr/finalqa.log recorded **306 first-run passes, 1 failure and 10 skips**. The V11 ending failure coincided with Windows resume. The production new and migrated 50-scene runs and both previously unresolved compatibility timings (390px mirror and Archive consent) passed in the full run.
- Six of the ten skipped diagnostics ran separately. V10/V11 historical capture and large-save reload passed first time. Interrupted draft timed out under concurrent load, then passed serially. Two long routes timed out under trace and a later run was interrupted by suspension. These are three additional retry-dependent cases.
- dist-ssr/resume-check.log recorded four passes, including the prerequisite V11 opening, V11 ending and both long Chapter 3 routes. Elapsed times of 1,686 and 1,782 seconds exceeded the original 900s budget. No quota exceptions. The longest observed task was 10.149 seconds. Preserve a performance blocker despite functional completion. All temporary power requests ended with their processes.
- Unique results across the full run and targeted tests: **309 first-attempt passes, 4 retry-dependent passes, 0 persistent failures among exercised cases and 4 live cases pending**. This combines multiple runs and harness revisions, not a single clean pass. No gameplay code was changed. The provider, recovery and commercial acceptance gates remain open.

## Independent recheck on 22 December 2026

At 08:03:04 UTC a second TLS read-only postgres snapshot of the linked production project matched the archived counts and ordered content hashes for all 53 tables. The DB manifest and all four encrypted files passed both ciphertext and decrypted SHA-256 checks again. No second database export was needed for this comparison. This does not cover subsequent writes, schema drift, or object bytes. The rehearsal below used the 01:07 archive.

## Backup and restore evidence

At 01:07:42 UTC the linked production pooler used required TLS, a temporary CLI login and transaction-local postgres role. The exporter verified read-only repeatable read. PostgreSQL 17.12 pg_dump used the exported snapshot, session role postgres and read-only defaults. Full database custom archive, 733 TOC entries. Hashes below are for this run. Directory outside Git under %LOCALAPPDATA%/TheArchiveRecovery/20261222T010742Z, user-only NTFS ACL. Manifest SHA-256 6569DD7BFEB1797E8A24D2DCB7E3DF2EB443D47EADAC620031DE99E9D192D7FF.

| DPAPI CurrentUser file | UTC | Bytes | SHA-256 encrypted | Source bytes | SHA-256 decrypted |
|---|---|---:|---|---:|---|
| counts.json.dpapi | 2026-12-22T01:08:50.3527493Z | 5446 | C3AA008E04EA3F810F07629362AFA6E784BD1DE944F03DCBF2CFB2954BAE337E | 5225 | 015A244C597A4329EE9919B7F167FD0103F6F08A25F928A9684758929DE1E257 |
| db.dump.dpapi | 2026-12-22T01:08:50.3506834Z | 478678 | A7E827FC17B020DCE4B38D795ACC2BBA06DA7E23A6BEB0C32C50FD7BF2B00D19 | 478460 | 950AC444E2E9648CCE95A7F12B174188ADC0AD0BFB711A2B37E8128D2A444D7C |
| roles.json.dpapi | 2026-12-22T01:08:50.3547925Z | 1254 | 34FCDA89AFB33EF573411DB3D4E00FCD08B5B6CAEA41E33DADBC153FE446BB12 | 1038 | B8E0B2E43AAF33269A9686BA5FFC4A5D397AACAA13B57BA63C56511232E72DB0 |
| supplement.json.dpapi | 2026-12-22T01:11:00.0988868Z | 4118 | 2680037BD471DA0EAC5FA0FE81D5A1FDB9F3EAF918CEF740B8B0F47CBEEE005F | 3896 | 8EEA00FC39FDBAC77E190235B528C6916AF05A4E7AEF143960F78B092AE16B5C |

All four encrypted files decrypted and rehashed successfully. The dump was restored from decrypted bytes. Protect the Windows profile and keys. The archive alone is insufficient if the profile is lost. A second independently decryptable off-device recovery copy remains necessary. To repeat, under the originating Windows user verify manifest and ciphertext hashes, decrypt each entry with Windows ProtectedData.Unprotect using CurrentUser and null entropy into a restricted temporary directory, verify source hashes, inspect pg_restore -l, then restore only to a fresh disconnected target. Stop on errors. Do not merge into any running project.

The counts file stores per-table count and SHA-256 over ordered row digests. Role attributes exclude passwords. Supplement captured separately after the dump contains 25 membership edges, schema ACLs, policy inventory, bucket configuration and five object metadata entries. Storage names and sizes matched the earlier encrypted export. No concurrent write freeze or fresh object byte comparison. This is a consistent database snapshot only. Managed settings, external payments, Vault keys and OAuth secrets require separate recovery controls.

## Local rehearsal and integrity

Restored auth, public, storage and supabase_migrations on a new SCRAM-protected loopback PostgreSQL 17.12 instance. Role names were mapped to NOLOGIN placeholders, not replicas of hosted elevated roles. The selected-schema restore returned zero errors. Schema-level ACL records were restored separately from the same archive after the initial profile probe exposed missing auth schema permission. Repeated the probe and postflight successfully. Hosted services, provider extensions, other schemas, complete role semantics and external OAuth were not rehearsed. The isolated cluster was stopped and its temporary data and plaintext backup copies removed after rechecking encryption.

53/53 table counts and content fingerprints matched the original snapshot before rehearsal. Added four local bucket metadata fixtures only, then applied exactly the six SQL files below in order on the restored clone, recording local migration versions. No real object upload. snapshot.sql preserved payload matched across migration. after.sql returned zero findings both before and after ACL replay. Raw row changes were confined to players, chapter_releases, playthroughs, storage.buckets and migration history, consistent with the tested backfills, bucket fixtures and version records. No production migration executed.

| Record | Source | Restored | After rehearsal |
|---|---:|---:|---:|
| Auth users / identities | 6 / 2 | 6 / 2 | 6 / 2 |
| Players / displayed IDs | 4 / 4 | 4 / 4 | 4 / 4 |
| Playthroughs / saves | 4 / 4 | 4 / 4 | 4 / 4 |
| Save / name receipts | 11 / 4 | 11 / 4 | 11 / 4 |
| Chapter / scene progress | 12 / 72 | 12 / 72 | 12 / 72 |
| Entitlements / admin audit rows | 0 / 0 | 0 / 0 | 0 / 0 |
| Analytics events | 101 | 101 | 101 |
| Buckets / object metadata | 1 / 5 | 1 / 5 | 5 / 5 |
| History versions | 35 | 35 | 41 |

Four distinct support IDs, no changed displayed IDs, invalid player IDs, orphan saves, unmatched receipts or missing story scopes. No separate public payments table identified. Empty entitlements cannot validate a real purchase or revoke path. Require external reconciliation and isolated payment tests.

**Access risk.** All four existing player records and saves belong to anonymous Auth identities. Both non-anonymous users had no player row. In six rolled-back local probes using authenticated role and simulated claims derived from the restored records, both non-anonymous users resolved Greyhaven via v15_profile and four anonymous calls were correctly refused with 42501. Player count remained four. This does not prove access to legacy progress through Google. Require owner-approved proof-of-ownership recovery and continuity testing on disposable identities. Never pair accounts by counts, name or guessed identity.

## Original E2E incident assessment

Three page.goto failures (phase05-media, phase04-mirror and phase03c-recovery) explicitly reported ERR_NETWORK_IO_SUSPENDED on loopback. Nine compatibility clicks hit their 90s or 180s test budget across phase03b opening/social, phase03c recovery, phase04 mirror, phase05 media and phone continuity. The V10 50-scene route hit a 15s click limit in Episode 2. These ten are consistent with timing instability during the same interrupted run, not conclusively attributable to suspension. One retry also timed out opening localhost before application interaction. All 13 subsequently passed with original timeouts. No reproducible gameplay defect established. Keep the original failures visible and collect browser traces and host sleep events on recurrence.


### Correlation with host events

Windows Power-Troubleshooter event 1 recorded sleep on Dec 21 at 11:29:48.829 UTC and wake on Dec 22 at 00:18:01.226 UTC. Playwright error-context file times cluster as follows. They approximate failure handling, not exact click times.

- Four click timeouts at 11:29:52 and three network suspensions at 11:29:56Ã¢â‚¬â€œ57 coincide with the sleep transition. Four further click timeouts at 00:18:00 coincide with resume. Environmental interruption is the strongest explanation for these 11 cases, directly reported by the browser for three.
- Mirror 390px and the Archive consent case failed at 00:19:56 and 00:20:05 following additional standby transitions. Classify as timing instability with uncertain cause. No persistent application defect reproduced in the original 13.

### One-worker follow-up

Both long checkpoint tests again exceeded their original 900s budgets in dist-ssr/serial.log. The first reached 901s without a recorded power transition. Peak IndexedDB timing was 4.68s and longest main-thread task 4.63s. Parallelism alone cannot explain this. The second reached the same Chapter 2 boundary but overlapped standby from 08:31:06 to 08:34:38 UTC. Its roughly 210s maximum task and IndexedDB samples are contaminated by suspension. Both reported zero quota errors. Neither proves a data loss defect. Keep both open pending stable-host profiling of Chapter 3 choice waits, virtual clock advancement and save work. No timeout, test or runtime behavior was changed.

## Pending SQL in mandatory order

| File under supabase/migrations | Dependency and compatibility risk |
|---|---|
| 202612120001_v13_episode_catalog.sql | V12 chapter_releases and entitlements. Adds price columns and check constraint. Validate existing release configuration and catalog visibility. |
| 202612120002_v13_paid_delivery_access.sql | Players, chapter releases and entitlements. New RLS completion ledger starts empty. Earlier analytics cannot substitute for verified completion. Existing paid access must be reconciled before cutover. |
| 202612160001_v14_accounts.sql | V12 player identifiers, admin permissions and completion checks. Locks players and updates every missing support_id using GH- and the full padded legacy number. Check duplicates, long IDs and missing values before UNIQUE and NOT NULL. Trigger protects IDs. |
| 202612160002_v15_story_platform.sql | V14 profiles and verified access. Adds three Greyhaven story scopes, foreign keys, separate story tables and v15_profile. Initial status testing. Verify V12 save path separately from story_saves. |
| 202612170001_v15_delivery_boundary.sql | V15 delivery plus private chapter-02 through chapter-05 and storage.objects RLS. Revokes direct legacy execution and adds restrictive policy. Missing buckets abort. |
| 202612170002_v151_release.sql | Previous boundary plus all five private buckets including chapter-01. Restricts free runtime objects, verifies previous episodes and guards story updates. Confirm old clients cannot downgrade or overwrite locked saves. |

No top-level DROP, TRUNCATE or DELETE identified in these six files. Admin functions include conditional revocation and write paths. Do not exercise them against real customers. Locks, constraint failures and changes to grants can still interrupt service. Do not run a partial set to clear the login message.

## Storage evidence from 21 December

Local user-only directory under %LOCALAPPDATA%/TheArchiveRecovery/20261221T080202Z, outside Git and hosting. See manifest.json for UTC, byte sizes and SHA-256 per file and objects.json for the five private keys and individual hashes. Manifest SHA-256 685ABF067E257081BFD190328E1D18C150F4490C541112CD6199ECA49B49649E.

| File | Bytes | SHA-256 |
|---|---:|---|
| storage.zip.dpapi | 8432054 | 47A619CCF3E445C60E2EE30F8DE82F201C96E9BC1F4BF36EB38FA439C39B794D |
| objects.json | 1070 | 0D0822E2802EEF4275BAE1E8BC7B8B2F2C44DA52CF2DC766E4867F924B56AC27 |
| history.txt | 2072 | F1A3A45AC20B89D164DC9CE9E4159496EBFE90E0A4DAA0DE4A702C2A84290FE7 |
| pekrbzxfcxtcrdpvvxaw.json | 17188 | 227834B8F5946B2D82A62EFBC861C2C8EEAE105B40CE0F5DBE61D571E27A52D6 |
| qtzltlqzayvcvnsgsdjw.json | 23021 | 5DEBA9071BF5C4B4EBD5DB21AC8AB22A1370BF1005468387F88589604AAF826D |

## Production runbook after separate approval

1. Arrange backup access through a securely configured source connection with full read coverage including Auth, metadata, sequences, ACLs, migration records and RLS-protected tables. No credentials in chat. Check roles, extensions, custom grants and storage configuration. Capture provider versions, OAuth URLs and redirects, SMTP, JWT/key rotation, secrets inventory, Vercel pins, payment settings and webhooks separately in the owner vault. Do not rely on SQL for provider-managed keys, external payments, browser IndexedDB or object bytes.
2. Rehearse before scheduling downtime. Reserve an initial 60Ã¢â‚¬â€œ120 minute maintenance window for planning only. Real duration is unmeasured. Allow at least twice measured backup, restore and verification time plus rollback margin. Freeze sign-ins, saves, payment approval, background jobs, uploads and admin changes across all clients. Drain requests and queue payment events with idempotency keys. Record UTC and WAL position and confirm no concurrent writers. If writes continue, discard the candidate recovery point and repeat under freeze.
3. Under a read-only repeatable-read exported snapshot keep the exporter open during pg_dump -Fc --snapshot and matching counts/digests. Capture schema, data, functions, policies, triggers, sequences, migration records, custom roles and grants separately where needed. Keep managed schemas as protected recovery evidence. Do not blindly import managed roles or internal tables into hosted Supabase. Compare Storage listing and configuration before and after byte export. Hash files, verify non-empty, pg_restore --list and full isolated restore, encrypt and independently verify off-device recovery.
4. Use a disposable disconnected PG17/Supabase-compatible instance with necessary extensions, no outgoing webhooks, OAuth or real payment side effects. Restore compatible roles, schema, data and constraints, reconcile managed Auth IDs, restore objects via Storage API into isolated private buckets, compare owners and metadata. Run supabase/rehearsal/snapshot.sql before migration and before any logins after migration. Check preserved digests, migration records, role grants and triggers. Add chapter-01, 03, 04, 05 via Storage API only in rehearsal first. Keep 02 intact. Run the six reviewed versions in order with stop-on-error and history tracking. Repeat snapshot and run supabase/rehearsal/after.sql expecting zero findings. supabase/v151_preflight.sql references later tables and cannot run unchanged against the initial V12 database.
5. Only after recovery passes and separate owner authorization, freeze again for a fresh final backup, validate its restore and compare history. Verify exactly the six filenames with a dry run. Provision the missing private buckets, verify RLS, upload approved content at separate hash paths, retain prior objects. Apply only the ordered list using the linked migration runner with explicit production reference check. Stop at any unexpected change. Never reset, repair history blindly or force replays.
6. Before writes resume, repeat snapshots and postflight, reconcile grants, verify the reviewed manifest hashes against actual objects, pricing, publish state and completion verifier. Dry check function availability without creating a profile.

~~~sql
select version from supabase_migrations.schema_migrations order by version;
select to_regprocedure('public.v15_profile()'), to_regprocedure('public.v151_runtime(text,smallint)');
select count(*), count(distinct support_id), count(*) filter(where support_id is null) from public.players;
select story_id,count(*) from public.playthroughs group by 1;
select story_id,count(*) from public.player_entitlements group by 1;
select id,public from storage.buckets order by id;
select id,status,episodes,free_episodes from public.story_catalog;
~~~

## Recovery

Keep maintenance active on failures. Preserve logs and completed versions. Roll back only an uncommitted transaction. Prior files may already have committed. Never drop columns, reset production, rewrite history or overwrite saves. Restore the verified snapshot into a separate recovery target, validate identities, receipts and entitlements, reconcile any post-snapshot writes and queued events, then obtain separate approval for controlled cutover with a compatible frontend and prior object pins. Recheck OAuth redirects, sessions, signed delivery and save isolation before reopening. No proven recovery time or zero-loss guarantee yet.

## Acceptance matrix

Use isolated test identities and mock payment references. Real customer records remain untouched.

1. Google OAuth returns to the correct origin and resolves the same authenticated account.
2. Authenticated v15_profile returns Greyhaven and stable ID. Anonymous access fails.
3. Fresh onboarding creates one profile across retries.
4. Concurrent signups get unique support IDs. Repeated calls retain IDs.
5. Returning users recover the same owner, displayed ID and progress.
6. Compare historical save hashes, revisions, playthroughs and receipts before opening the game.
7. Save, refresh, close, reopen and resume on a second isolated browser. Confirm no stale revision overwrites.
8. Two accounts cannot read or mutate one another's rows or share browser state after switching.
9. Free player can start Episode 1 with 20% cap.
10. Episodes 2Ã¢â‚¬â€œ5 require correct ownership and verified prior completion.
11. Non-admin denied. Authorized admin actions leave scoped audit records.
12. Verify manual payment approval with a synthetic reference and duplicate retry.
13. Grant and revoke a test episode. Re-check delivery, preserved saves and other account.
14. Reject unauthorized, expired and direct protected object requests.
15. Exercise scenes 01Ã¢â‚¬â€œ50 in order including choices, playback, resume and chapter boundaries using authorized test access.
16. Re-run historical regression including old receipts, IDs, local saves and QA checkpoints.
17. Run public build audit against reviewed graph, asset hashes, protected text and owner-only exclusions.

### Previous regression baseline (before this final review)

- TypeScript and lint exited 0. Two offline SQL rehearsals passed. Final unit run passed 1,965 of 1,965 in 156 files using two workers. Excluded generated dist-ssr copies after Vitest collected duplicate checkout tests. Earlier parallel timeouts in v12Database and chapter2Finale cleared without timeout changes.
- Security and preflight tests passed 16/16. An audit pairing older files with Playwright's temporary graph correctly rejected the mismatch. A fresh public-soft-launch build and its matching graph passed the public audit. No production deployment.
- Playwright full run 317 total, 294 passed, 13 failed, 10 skipped. Three localhost navigation failures reported ERR_NETWORK_IO_SUSPENDED. The other ten were timeouts during the interrupted run. No proof that all timeouts shared the same cause. Targeted rerun passed 10/11 including the migrated 50-scene route. One localhost page load timed out. That case and two additional original failures passed 3/3 serially. Across runs 307 unique passes, zero unresolved executed failures, ten unexecuted. This was not a clean single pass. Logs in dist-ssr/readiness-e2e.log, readiness-retry-e2e.log and readiness-final-e2e.log.
- The original ten skips comprised four V12 live tests (auth rate limit, Chapter 1 cloud resume, diagnostics, old-save linking), four V12 long checkpoints (two capture routes and two Chapter 3 resume tests), two V13 stress tests (large checkpoint and interrupted journal). Keep live tests disabled against production. Run with disposable identities on an approved isolated restore and exercise long and stress cases before relying on historical recovery. Local mocks and synthetic 50-scene paths do not validate hosted payment or OAuth.
- Temporary plaintext copies of the five downloads and ZIP files were removed only after validating the encrypted archive and matching restored object hashes. The encrypted archive and metadata remain. No external payment export available. The later privileged dump is documented above.
- Staging admin column grants documented separately in V151_PRODUCTION_REVIEW.md are outside the six migrations. Compare effective grants and test least privilege separately. Do not automatically copy grants.

