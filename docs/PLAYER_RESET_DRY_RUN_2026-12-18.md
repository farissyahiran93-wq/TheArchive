# TheArchive account reset · 18 December 2026

**Historical pre-reset inventory.** The owner subsequently confirmed the eight additional anonymous accounts and the Google test identity. See the [completed reset and restore report](PLAYER_RESET_RESULT_2026-12-18.md) for the current status. This dry run contains aggregate counts only.

## Target and scope

The requested reference `pekrbzxfcxtcrdpvvxaw` matched the local link, application origin and pooler reference. The authenticated project listing independently returned one matching ID, organization, link and database hostname in ap-northeast-1. The CLI identified the linked connection as production. The database returned 35 migration versions ending at 202612090004. All six candidate migrations remain pending.

There are 56 Auth users. The earlier figure of 47 counted anonymous users **joined to players**. It excluded eight anonymous users without a player. There is no evidence here that those eight signed up after the previous inspection. All eight have session records. Without confirmation of their origin, do not add them to a deletion list.

One non-anonymous user has a verified Google identity, matching provider subject, verified email mapping, creation time and session in the original 18 December 08:50 Malaysia-time sign-in window. There is no player or admin record for it. Confirm ownership using that event with the owner before deletion. Do not use a provider-wide selector or infer ownership from an email domain. Supabase project membership and the external Gmail account are outside scope.

| Inventory | Before | Deleted | Remaining at dry run |
| --- | ---: | ---: | ---: |
| Anonymous Auth with player | 47 | 0 | 47 |
| Anonymous Auth without player | 8 | 0 | 8 |
| Google Auth without player | 1 | 0 | 1 |
| Player profiles including 23 flagged testers | 47 | 0 | 47 |
| Playthroughs | 51 | 0 | 51 |
| Game saves | 31 | 0 | 31 |
| Save write receipts | 833 | 0 | 833 |
| Name update receipts | 26 | 0 | 26 |
| Gameplay and player-name analytics events | 217 | 0 | 217 |
| Chapter progress | 21 | 0 | 21 |
| Scene progress | 46 | 0 | 46 |
| Chapter 2 tester entitlements | 3 | 0 | 3 |
| Other entitlements, player interest and public player sessions | 0 | 0 | 0 |
| App admins, app audit rows and Auth database audit rows | 0 | 0 | 0 |
| Chapter definitions and game configuration rows | 5 + 2 | 0 | 5 + 2 |
| Private chapter-02 bucket and shared objects | 1 + 5 | 0 | 1 + 5 |

Auth-managed state is live and can change independently. At inspection the 47 players had 47 session records and 947 refresh records, the eight unlinked accounts had 8 and 27, and the Google candidate had 2 and 4. There were 57 authentication-method records and one Google provider identity. No MFA factors, SCIM users, OAuth consents, OAuth authorizations, WebAuthn credentials or detached refresh records were found. One unassigned Auth flow row has no target owner. Leave it to Auth. No user was a superadmin or had a custom admin/role flag. The app admin table was empty. These checks do not enumerate Supabase organization members.

The five object paths exactly matched the [shared pilot manifest](../api/protected-content.mjs). Neither ownership field was set. There were no multipart uploads. Do not delete, move, reassign or change bucket visibility. Google sign-in was enabled and the exact local return URL was in the hosted allowlist. No real sign-in was initiated.

## Backup and restore gate

No export, new backup, restore or backup of object bytes was performed. No backup path exists for this run. The CLI listed zero available backup entries, reported PITR disabled and did not provide a usable physical recovery point. A WAL backup capability flag alone is insufficient evidence. Local inspection did not find PostgreSQL dump/restore tools or Docker on PATH. The offline synthetic rehearsal does not verify restoration of these users.

1. Resolve the eight-account scope and confirm the Google event. Recheck project identity, permissions, account categories and counts. Do not use an unfiltered delete. Establish a restricted, encrypted backup destination and an isolated restore target. Confirm the retention deadline and restore operator with the owner. Avoid placing dumps or identity mappings under the checkout.
2. Follow [the backup and restore procedure](SUPABASE_STAGING_REHEARSAL.md#backup-and-restore-procedure-for-an-approved-operator) through the recovery drill. Verify a provider restore point covering the cut or create a complete logical export with compatible PostgreSQL tools. Include Auth users, provider mappings, roles, sequences, schema, grants, RLS, functions, data and migration history. Retain the exact target UUID and owner mappings privately. Record checksums, timestamp, configuration references and a pre-reset [snapshot](../supabase/rehearsal/snapshot.sql). The snapshot does not replace a backup.
3. Verify checksums, then restore to an isolated restricted target. Check provider-to-user mapping, owner UUIDs, numeric IDs, all saved revisions and receipt hashes, counts, constraints and permissions before any test writes. Separately preserve Storage bytes if affected. [Database backups](https://supabase.com/docs/guides/platform/backups) do not include those bytes. Provider credentials and external configuration require separate secure custody. If a restore cannot be demonstrated, stop.
4. Keep writers quiescent across the cut or retain an ordered change ledger covering updates and deletes. A full restore to an earlier point can erase unrelated later work. Use the [reconciliation procedure](SUPABASE_STAGING_REHEARSAL.md#rollback-and-reconciliation) before any recovery. A production restore or configuration change needs separate approval.

## Dependency order if the gates are cleared

Live foreign keys on public player records use NO ACTION. No custom Auth/public row triggers or rewrite rules were present. Event triggers cover DDL only. Storage has its own protection triggers. RLS is enabled on all public tables and ordinary clients have no DELETE privileges. No app or Auth security audit retention conflict was found. Preserve security logs, migration history and existing configuration. Do not purge logs, change retention, reset ID sequences or disable controls.

1. Immediately before the cut, capture the confirmed identity set privately, verify no new targets, admins, linked providers, files or other dependencies, and stop on drift. Prevent concurrent player writes and new sign-ins through an approved maintenance arrangement. Account for existing client sessions and automatic registration.
2. In one authorized server-side transaction lock and recheck the exact player owners and runs. Remove name-update receipts before their analytics events. Remove save receipts, game saves, chapter and scene progress and gameplay analytics for those runs. Remove the runs, then scoped player sessions, interests and entitlements, then players. Check each affected count and the preserved rows before commit. Roll back on mismatch. Do not delete the Google candidate through a broad player query.
3. Use the [Supabase Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser) server-side for one confirmed user at a time. Recheck each user's identity and exclusions first. Verify the result and journal it privately before the next call. The Auth calls cannot join the public SQL transaction. Auth-managed sessions, identities and associated refresh records have cascading relationships. Do not remove Auth internals by hand. Previously issued access tokens can remain valid until expiry, as explained in [Supabase user management](https://supabase.com/docs/guides/auth/managing-user-data).
4. On failure, stop immediately and preserve the exact committed counts and completed Auth call ledger. Compare to backup in isolation and reconcile instead of retrying the entire batch. Do not recreate users with new UUIDs as a substitute for restoring owner mappings.
5. Recheck the inventory, target absence, excluded identities and sessions, orphan counts, audits, shared object paths and hashes, grants, policies, provider settings and migration versions. A successful player reset would leave zero profiles, runs, saves or tester grants. Anonymous users remaining would be eight if excluded, zero only if all are confirmed in scope and no new accounts appeared. Local saves, owner QA data and checkpoints remain untouched.

## Separate next-login review

Resetting accounts cannot install a database function. Follow the [ordered six-file plan and preconditions](SUPABASE_STAGING_REHEARSAL.md#findings-and-decisions). After a verified empty reset, use a fresh **post-reset** staging baseline. Zero historical runs, entitlements and completions would remove the old Greyhaven assignment concern. The pre-reset backup still contains those records and requires the earlier review if restored. No player-to-Google transfer is requested.

1. On separately approved staging, verify the 35-version baseline and provision only missing private buckets through Storage. Preserve chapter-02. Dry-run precisely the six pending files. Apply V13 catalog and completion access, V14 accounts, V15 platform, delivery boundary and V15.1 release in order. V14 wraps V13 paid access and supplies support IDs, chapter lookup and profile creation. V15 calls that profile function and joins the story catalog to implement `public.v15_profile()`. The final two files govern content delivery.
2. Compare the before/after snapshots and require zero [postflight findings](../supabase/rehearsal/after.sql) before login. Test Google with staging-only credentials and a fresh browser profile. Prove backup recovery and access restrictions. For production, obtain separate approval, take another verified backup, repeat the target, dry-run and empty-data checks, apply only the reviewed versions and repeat acceptance before traffic. Stop on a failed file. Earlier files may already be committed. No automatic down migrations exist.
3. The Vercel production alias still serves revision 37c2866e. The later 4db0a9b7 build failed the [public settings check](../scripts/prepare-vercel-player.mjs). Verify the frontend URL, publishable key and cloud registration switch together, then matching server-only delivery settings, manifest pins, private objects and audited player output. Deployment needs separate approval.
4. After approval and successful migration checks, the owner can open the correct player origin in a fresh browser profile, choose Continue with Google and use the same Gmail account. Verify the authenticated profile POST returns 200, save an in-game name, then reload and confirm a stable new player ID and no previous progress. Opening an investigation also requires the protected-content API. Do not clear the existing QA browser's local data.
