# TheArchive V15.1 staging and regression register

## Decision

Read-only CLI discovery found one accessible organization, one project (thearchive-greyhaven, production), no separate branch records and one bucket, chapter-02. No staging target is available under this login. A project in another account would need separate confirmation. The linked project remains production. Do not relink the working checkout.

Create an independent project through [Supabase New project](https://supabase.com/dashboard/new). Choose the intended organization, check costs, name it thearchive-staging, pick a region and store the generated database password privately. Leave it empty. Return only the project name, reference ID, region and confirmation of isolation. No secrets or connection strings. The player URL and separate console origin can be agreed later.

## Database and Storage

The production migration list ends at 202612090004. A new blank project needs a reviewed V12 foundation first. Do not run the six files alone on an empty database, replay historical tester data, or copy production identities. Reconcile the 35 historical versions and managed schemas using the [rehearsal plan](SUPABASE_STAGING_REHEARSAL.md). A fresh post-reset snapshot and recovery test must precede authorized changes.

| Pending version in order | Review and acceptance condition |
|---|---|
| 202612120001 | Episode catalog and nullable pricing metadata. No pricing activation. |
| 202612120002 | Verified completions and entitlement check. No direct completion insert by a player. |
| 202612160001 | Google profiles, stable support IDs, legacy number preservation and MFA admin functions. Stop on support column drift. |
| 202612160002 | Story catalog, v15_profile(), scoped grants and saves. Keep Greyhaven in testing initially. |
| 202612170001 | Published paid chapter and story checks, restricted object access. Requires private chapter-02 through chapter-05 and object RLS. |
| 202612170002 | Adds free chapter restrictions, cumulative runtime authorization, separately reviewed completion and save guard. Requires all five private buckets. |

Production chapter-01, chapter-03, chapter-04 and chapter-05 were absent from the listing. Prior inspection recorded chapter-02 as private with five objects. The current listing verified its existence only. No changes proposed for production.

On confirmed staging only, inspect Storage before provisioning anything. Use [check-staging-v151.ps1](../scripts/check-staging-v151.ps1) with CLI 3.5 on PATH. Set ARCHIVE_APPROVED_STAGING_REF to the independently confirmed staging reference and supply the identical -ProjectRef argument. It refuses the known production project and never falls back to the linked target. Inspect the five rows even if it stops for missing prerequisites. Stop on a public or mismatched bucket or disabled RLS. After approval create only absent chapter-01 through chapter-05 with Public off via [Storage](https://supabase.com/docs/guides/storage/quickstart). Do not insert into managed tables. Verify all five again and check object restrictions and hashes separately.

After explicit staging approval, rehearse the ordered migration on that isolated baseline. Run [after.sql](../supabase/rehearsal/after.sql) before any account creation and require zero findings. Compare snapshots and grants. On failure stop at the first failed version, pause writes, retain deltas, restore the matching staging database, objects and Auth configuration, and reconcile IDs, revisions and permissions before resuming.

## Real staging acceptance protocol

Requires separate approval for staging writes and a protected player origin with its API. Use two unrelated Google testers A and B, two clean device profiles and a separate MFA operator. Never use production accounts, real payments, live credentials in fixtures, raw HAR exports or screenshots of signed URLs. Record test ID, build digest, device, time, response status and redacted outcome.

| Test | Action and pass condition |
|---|---|
| S1 Google | Configure a separate Web OAuth client and test audience. Use the exact staging provider callback, approved player Site URL and exact return URL ending in /. Store the secret in Supabase only. Cancel once, then sign in as A. Cancellation leaves the gate closed. Successful callback returns to staging. Auth user and v15_profile requests return 200. No PGRST202. |
| S2 Profile | Before name setup deny runtime. Save name, start Greyhaven, rename, refresh session and sign out/in. One stable GH ID, new name retained, no duplicate account. B gets another ID and no A data. |
| S3 Save | A sends an actual reply and waits for sync. On device two sign in as A, continue and compare scene, decision and evidence. Attempt concurrent different saves from the same revision. Require conflict handling without lost updates. Repeat at endgame and check the 5 MiB limit. Verify B cannot access A's save, another story cannot overwrite Greyhaven, and logout clears the previous view. |
| S4 Admin | Deny ordinary player and non-MFA operator. MFA operator searches A by GH ID. Reject an unverified grant. Use a synthetic payment reference to grant Episode 2, refresh A, confirm B unchanged, then grant all and revoke one. Check operator, before/after, story, reference and audit history. Revocation retains progress. |
| S5 Episodes | With testing status allow named A only Episode 1. Reject direct object reads, wrong story, forged save and grant without prior verified completion. Only in an approved isolated release fixture verify completion with independent evidence and enable the relevant catalog and chapter statuses. Play 1→2→3→4→5, including media, reload and refresh. Check SHA-256 against approved assets. Deny expired URL after 60 seconds and deny new affected tickets after earlier access revocation. Do not expect already downloaded bytes to disappear. |

Local evidence includes both modes of scripts/test-v151-preflight.mjs, including --fresh, and mocked CLI output plus production, malformed and unconfirmed target refusal. Hosted S1–S5 remain unexecuted. See [Google setup](https://supabase.com/docs/guides/auth/social-login/auth-google) and [redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls).

## Eleven historical failures

References are test files under tests/e2e and original failure numbers in dist-ssr/v15-regression.log. These diagnoses use that log and source inspection. The mixed run served a standalone private build where public tests expected the previous free-only client. Missing UI assertions do not demonstrate save loss. The current shell authenticates before loading the authorized runtime.

| Failure and spec | Cause and classification | Proposed verification or fix |
|---|---|---|
| 1 chapter1-release-continuity:33 V10 | Historical seed enters the current opening path. Shared helper expects the older Cipher greeting. Fixture mismatch, migration fidelity still open. | Use an actual delivered V10 checkpoint. Assert existing transcript and next migration receipt. |
| 2 chapter1-release-continuity:33 V11 | New Game expects V11 greeting and ten TRACE missions. Obsolete route assumption. | Separate historical V11 continuation from current V13 conversation playthrough. |
| 4 public-chapter-boundary:21 | CHAPTERS & SCENES click timed out. Pre-auth archive and COMING SOON assumption outdated. | Try flags before login, then verify locked access via authenticated library and denied tickets. |
| 5 master-scene04:23 | V10 helper failed before deferred TRACE interaction. Fixture mismatch. | Pin the old deferred state and test migration without inventing an install or replacing delivered lines. |
| 6 public-chapter-boundary:42 | Later-chapter warning absent for global primary save. Wrong target and unscoped fixture. | Compare original bytes, separately test scoped later save without grant and require no download. |
| 7 public-chapter1-playthrough:23 | V11 helper expected old greeting on current New Game. Outdated opening. | Run current free chapter with named user, no grants and a denied Episode 2 transition. |
| 8 public-chapter-boundary:61 | Compressed global journal expected a warning before account binding. Outdated warning expectation. | Preserve original journal bytes, test owned pending journal and no cross-account replay. |
| 9 public-chapter-boundary:72 | Historical Scene 10 warning copy missing on private target. Wrong target. | Check preservation of original primary record and unsupported-save handling under authenticated runtime. |
| 10 public-chapter-boundary:91 | Archived Bulletin global journal expected a warning. Outdated startup assumption. | Compare journal bytes after reload and verify no replay, import or knowledge award. |
| 11 v11-campaign:7 | Default helper expects V11 greeting and a recovery mission. Obsolete New Game assumption. | Exercise recovery on historical fixture only and verify no TRACE gate for new saves. |
| 13 public-v13-chapter1:5 | Helper forces CONTINUE WITH SUBTITLES on a normal audio path. Test assumption outdated. | Exercise normal audio and explicit playback failure separately, then verify free completion and blocked paid continuation. |

No production defect is established by these failures alone. Preserve the migration, isolation and denial assertions until target-specific retests pass.

## Backup clarification

[Reset verification](PLAYER_RESET_RESULT_2026-12-18.md) records 31 current game_saves and 833 save_write_receipts. A receipt records request ID, playthrough, expected and committed revisions, save version and data hash. It cannot recreate the historical snapshot. The isolated PGlite restore reconstructed 45 tables, matched fingerprints and both sequences, checked all 31 saves against receipts and restored the Google identity mapping. The simulated reset was rolled back locally. No hosted restoration, active session recreation or Storage byte restore occurred. This is a review of recorded evidence, not a new decryption or restore.
