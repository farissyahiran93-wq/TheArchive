# TheArchive · completed account reset

**18 December 2026, 11:52 Malaysia time.** The owner confirmed all eight additional anonymous users and the single Google test identity described in the [dry run](PLAYER_RESET_DRY_RUN_2026-12-18.md). The project reference, CLI environment, organization and database host were checked again before the reset. Production project `pekrbzxfcxtcrdpvvxaw` matched.

## What changed

The email used for the Google test also serves as the owner's admin email. The project identity had no admin membership, privileged claim, MFA factor or additional provider. The app checks membership by user UUID and requires MFA. The admin table was empty before and after. The reset only removed project Auth accounts. It did not operate on Gmail, organization membership, Google Cloud, provider configuration or the owner's local browser data. A future player account will not inherit admin access from its email.

| Record | Before | After |
| --- | ---: | ---: |
| Anonymous Auth users with / without a player | 47 / 8 | 0 / 0 |
| Google test user / provider identity | 1 / 1 | 0 / 0 |
| Auth sessions / refresh records / authentication-method claims | 57 / 978 / 57 | 0 / 0 / 0 |
| Players / playthroughs / saves | 47 / 51 / 31 | 0 / 0 / 0 |
| Chapter / scene progress | 21 / 46 | 0 / 0 |
| Save / name receipts | 833 / 26 | 0 / 0 |
| Gameplay analytics / chapter tester grants | 217 / 3 | 0 / 0 |
| Player sessions in public schema / interest / other grants | 0 / 0 / 0 | 0 / 0 / 0 |
| App admins / admin audit rows / Auth database audit rows | 0 / 0 / 0 | 0 / 0 / 0 |
| Chapter releases / game configuration | 5 / 2 | 5 / 2 |
| Private buckets / shared objects | 1 / 5 | 1 / 5 |
| Applied app migrations | 35 | 35 |

One unassigned Auth flow record was preserved because it had no user owner. No orphaned saves or partial deletion failures were found. SHA-256 comparisons matched the original chapter definitions, game configuration, admin and audit tables, Storage bucket and object metadata, application and Auth migration histories, unassigned Auth flow and both sequence states. The five object paths matched the shared Chapter 2 pilot. No Storage operation was performed. Object bytes were neither downloaded nor independently hashed. Google remained enabled and the local return URL remained allowed.

The public SQL ran as one guarded transaction after a fingerprint comparison and a local rehearsal that rejected a changed record. It removed receipts, saves, progress, gameplay events, runs, tester grants and player rows in dependency order. It did not disable RLS or change grants. The 56 separate server-side Auth Admin deletions ran after the transaction. Each identity was rechecked before deletion and verified absent afterward. The Google identity was last. The Auth Admin list and subsequent SQL inventory both returned zero accounts. The two systems did not share one transaction. Previously issued access tokens may remain valid until they expire. No new sign-in was initiated.

## Protected recovery set

The physical backup list was empty, PITR was disabled and the standard CLI dump required unavailable Docker. Instead, an encrypted logical recovery set was created in the owner's local Windows profile under `%LOCALAPPDATA%\TheArchive\Recovery\20261218-1142`. Keep this directory private and outside Git. Windows DPAPI CurrentUser protection ties it to the original Windows user profile. Do not discard that profile or assume that a copy alone is portable.

The 11 encrypted backup files contain the schema inventory, baseline digests and sequence state, public data, Auth data including identities, migration history, Storage bucket and object metadata, and seven save blocks with their count. The archive also contains the isolated verifier, a checksum list and separate encrypted operation records. No email, account identifier, secret or token is needed in this report. This is a recovery set for the affected records, not a full managed-service image. Provider credentials, Google settings, local device saves and Storage file bytes are outside it.

**Verified.** The source fingerprints matched before and after export and at the guarded cut. Every encrypted file passed readback and subsequent checksum checks. The isolated PGlite restore reconstructed 45 tables with type, uniqueness, generated-column and foreign-key checks, matched every table fingerprint and both sequences, validated all 31 current saves against their write receipts and re-established the Google identity mapping. The test rolled back the simulated reset. A live hosted restore, provider login and recreation of active sessions were not attempted.

### Repeat the offline recovery drill

Use the original Windows account, the repository's installed dependencies and a trusted PowerShell session in the repository. No project credentials or hosted writes are needed. The verifier uses in-memory PostgreSQL. Do not redirect the decrypted input or enable command tracing.

```powershell
$recovery = Join-Path $env:LOCALAPPDATA 'TheArchive\Recovery\20261218-1142'
$checks = Get-Content -LiteralPath (Join-Path $recovery 'encrypted-files.sha256')
if ($checks.Count -ne 11) { throw 'Incomplete backup' }
foreach ($check in $checks) {
  $file, $hash = $check.Split(' ')
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $recovery $file)).Hash -cne $hash) { throw 'Backup mismatch' }
}
$work = Join-Path (Get-Location) ('dist-ssr/recovery-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $work | Out-Null
foreach ($file in 'reset-restore.ps1','reset-restore.mjs') {
  Copy-Item -LiteralPath (Join-Path $recovery $file) -Destination $work
}
& (Join-Path $work 'reset-restore.ps1') -Dir $recovery
```

For an actual recovery, first obtain separate owner approval. Freeze application and Auth writes, take a new protected snapshot and retain all post-cut changes. Replay the verified records only into an isolated, compatible database. Follow the verifier's jsonb_populate_recordset mapping, explicit non-generated columns and preserved identity values. Restore Auth users and provider mappings before player owners, then runs and child records, receipts and grants. Do not overwrite new accounts, reactivate old sessions, replace managed schemas or restore old refresh credentials to a live service. Use a reviewed Supabase Auth recovery procedure for any hosted identity import. Reconcile any new Google account by provider subject and verified ownership, not email alone. Preserve independently issued IDs and audit entries. Reconcile later revisions, payments, revocations and sequence high-water marks before reopening. Use the [recovery checklist](SUPABASE_STAGING_REHEARSAL.md#rollback-and-reconciliation). No recovery is currently required.

## Fresh-start release plan · separate approval required

1. Keep player registration paused operationally until the profile service is ready. No hosted sign-in setting was disabled. Do not reuse the pre-reset backup as the clean staging baseline. Take a fresh post-reset backup and run [snapshot.sql](../supabase/rehearsal/snapshot.sql) before migration. Confirm zero players, runs, grants and saves again. Revisit historical assignment only if data has returned.
2. On an approved isolated staging project, verify the 35 applied versions. Preserve private chapter-02 and provision missing chapter-01, chapter-03, chapter-04 and chapter-05 through the Storage API. Keep object RLS enabled. Review the dry run against [the six filenames](SUPABASE_STAGING_REHEARSAL.md#findings-and-decisions).
3. Apply only after separate staging approval, in order: 202612120001 catalog, 202612120002 verified completions, 202612160001 V14 account functions, 202612160002 V15 platform, 202612170001 paid delivery boundary, 202612170002 V15.1 runtime. The account path requires the V12 player/save/entitlement foundation, V13 access dependency, V14 support ID and profile logic, and V15 story catalog and v15_profile(). Resetting rows cannot create the missing function.
4. Repeat the snapshot and require zero [postflight findings](../supabase/rehearsal/after.sql) before test logins. Use a separate staging Google client, test audience and isolated browser origin. Verify name persistence, owner isolation, first-episode delivery and denied paid access. Rehearse rollback. For production, require a new decision, verified clean backup, explicit target check, dry run and the same checks. Stop on a failed version. Earlier files may already be committed.
5. The previous Vercel inspection found production on 37c2866e and the 4db0a9b7 attempt failing the public configuration check. Recheck the frontend project URL, publishable key and cloud-registration switch, server-only delivery configuration, manifest pins and reviewed private content. Use the audited player build and separate deployment approval. Never publish the default standalone output.
6. After the approved migrations and checks, the owner can use a fresh browser profile at the allowed player origin, select the same Google account, confirm HTTP 200 for the authenticated profile request, save a display name and verify the same new player ID after reload. Old local saves and QA checkpoints remain on their original devices. The static preview still needs a separate protected-content backend to play.
