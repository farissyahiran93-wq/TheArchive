# Release and recovery runbook · approval required

## V16 local implementation · 23 December 2026

Use the signed-off pre-change inventory and a verified encrypted backup. Restore the archive into a newly created, authenticated loopback-only cluster. Compare all table digests before applying the six pending V15.1 migrations, run supabase/rehearsal/after.sql, then apply 202612230001 and compare the same preserved fields, IDs, receipt hashes, grants, roles and private policies. Never apply tester seeds to a restored baseline. Keep the original archive immutable.

The production branch of prepare-vercel-player.mjs now requires the expected project, platform flag, V16_CALLBACK_ORIGIN matching the public origin and an affirmative service-only v16_ready(). It must also pass the original configuration, inventory and package audits. An origin variable cannot verify the actual remote Google redirect allowlist. Validate it in the isolated browser first. The admin route requires separate hosting configuration. A failed preflight, unknown pin or unsuccessful recovery rehearsal stops promotion. For incidents halt writes, preserve receipts, restore to a fresh isolated target and reconcile newer data before any separately authorized cutover. Never roll a historical dump over player data.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


Status NO-GO. These are future operator actions. Technical readiness never grants publication permission. Use the [V15.1 evidence and checksums](V151_BACKUP_READINESS_20261221.md) for historical proof, not as the final recovery point.

## Decision and execution order

1. Owner approves recovery policy, maintenance window and scope. Release lead records deployment ID, project reference, frontend commit, protected manifest hashes and previous compatible release. Database lead independently checks project and history. Storage lead records all private bucket settings and object hashes.
2. Before a production window, verify identical steps on a fresh disposable clone and separately approved staging target. Do not overwrite staging. Block if Auth recovery, test payments, operator privileges, cloud conflict resolution or protected object delivery remain unverified.
3. Plan a provisional 60–120 minute service window for V15.1 only, subject to observed drill timings. Reserve at least twice the measured backup, restore and verification duration plus rollback contingency. No proven RTO. Freeze all sign-ins and writes including uploads, background sync, approvals and jobs. Drain inflight transactions. Queue external events with deduplication keys and record the boundary in UTC.
4. Immediately before any authorized migration take a new logical archive with exported repeatable-read snapshot and matching counts, hashes, role memberships, ACLs and migration records. Separately record OAuth configuration and provider dependencies in a secure vault. Re-export object bytes and bucket settings under freeze. Compare listings and digests before and after. If any unaccounted write occurs, restart the backup.
5. Encrypt under owner-controlled recovery keys outside Git and hosting. Verify SHA-256 and lengths of ciphertext and decrypted files. Test an independent off-device restore. The prior Windows DPAPI backup depends on that user profile. Verify archive contents, ACL replay, all table hashes, session and ID preservation, metadata and actual private object retrieval before proceeding.

## Read-only checks for the authorized operator

~~~sql
BEGIN READ ONLY;
SELECT version FROM supabase_migrations.schema_migrations ORDER BY version;
SELECT count(*), count(DISTINCT auth_user_id),
       count(*) FILTER (WHERE id <> auth_user_id) AS owner_mismatch
FROM public.players;
SELECT count(*), sum(revision), max(octet_length(save_data::text)) FROM public.game_saves;
SELECT count(*) AS orphan_saves FROM public.game_saves s
LEFT JOIN public.playthroughs p ON p.id=s.playthrough_id AND p.player_id=s.player_id
WHERE p.id IS NULL;
SELECT id,public FROM storage.buckets ORDER BY id;
SELECT bucket_id,count(*) FROM storage.objects GROUP BY bucket_id;
SELECT to_regprocedure('public.v15_profile()'),to_regprocedure('public.v151_runtime(text,smallint)');
ROLLBACK;
~~~

Run supabase/rehearsal/snapshot.sql before any OAuth smoke tests, under the same timezone. Do not call profile RPCs as probes. Some supabase/v151_preflight.sql statements need tables unavailable before migration. Use only statements appropriate to the verified version.

## Exact V15.1 list, unchanged

| Order | File in supabase/migrations | Requirement and effect |
|---|---|---|
| 1 | 202612120001_v13_episode_catalog.sql | V12 chapter releases and entitlements. Add pricing and catalog |
| 2 | 202612120002_v13_paid_delivery_access.sql | Existing players and releases. Establish trusted completions |
| 3 | 202612160001_v14_accounts.sql | Preserve numeric IDs, backfill unique support IDs and install admin checks |
| 4 | 202612160002_v15_story_platform.sql | Depends on V14 and V13. Add catalog, locked story scopes, grants, saves and v15_profile |
| 5 | 202612170001_v15_delivery_boundary.sql | Private chapter-02 through chapter-05, Storage RLS and delivery checks |
| 6 | 202612170002_v151_release.sql | All five private buckets including chapter-01. Restrict runtime, verify progress and guard writes |

The linked production record had chapter-02 only. After explicit authorization use Storage API for missing private buckets. Keep all old objects. Verify expected 61 protected entries against reviewed manifests. Five backed-up pilot objects do not cover that release. Do not insert hosted Storage metadata by SQL. Require a migration dry run showing exactly this list. Do not apply any additional V16 or proposed admin grants as part of the six.

## Postflight, smoke and stop conditions

Before writes resume require 41 matching versions if starting at 35, identical preserved snapshot hashes, four or current baseline distinct unchanged IDs, zero missing owners, zero orphan saves or unmatched receipts and zero rows from supabase/rehearsal/after.sql. Compare effective grants, function signatures, old and new save paths, publication state and private object checksums. Verify reviewed graph and public audit match the promoted frontend. Stop on any unexpected write, drift, digest change, lock overrun, authorization anomaly, missing ticket, identity mismatch or unresolved rollback issue.

Only after authorized cutover use approved synthetic identities for homepage → Google → profile → onboarding → choose story → save → reload → second browser. Verify independent account denial, operator MFA, paid gating, no accidental tester access and owner checkpoint isolation. Never test by overwriting real player saves. Require owner acceptance of the full regression matrix in the gap analysis before reopening to players.

## Failure recovery

Hold maintenance and record current versions and logs. Roll back only an open transaction. Never assume all six files share one transaction. If already committed, use a reviewed forward repair or restore to a separate recovery target. Reconcile managed Auth, role grants, secrets and object ownership explicitly. Validate all receipts, entitlements, queued payments and post-snapshot writes before separate owner authorization for cutover. Pair prior manifests with a compatible frontend. Never reset production, edit migration history, replace player accounts or replay external payments blindly. Rehearse rollback with legacy clients and keep the original recovery media sealed.
