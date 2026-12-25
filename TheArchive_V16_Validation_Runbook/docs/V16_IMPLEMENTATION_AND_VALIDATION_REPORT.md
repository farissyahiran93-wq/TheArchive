# TheArchive V16 | Phase D evidence and release runbook

23 December 2026 · c52025f64c951e7dd8052c47ba2f3b46e6c3ebf6 · **Incomplete. Do not start Phase E.**

## Evidence from this run

Linux selective checkout. The latest GitHub commit returned matched the reviewed reference. No Windows volumes, Windows working tree, Docker socket, native PostgreSQL client or Supabase CLI were accessible. No disposable backend was supplied. No changes to accounts, environments, power settings or remote files.

| Scope | Result and boundary |
|---|---|
| Node | 14/14 first run including 12 supplemental tests |
| Vitest | 5/5 first run in src/platform/v16.test.ts |
| PGlite | Legacy and fresh fixtures passed. The extra fresh check returned v16_ready true and verified synthetic profile, write, read, repeated request, revision conflict and second-account isolation |
| Commerce and admin | Fixture roles, bundle decisions, replay, revocation and audit assertions passed. No real console or receipt reviewed |
| Browser | Chromium 158 reached two allowed loopback servers and the third received zero requests. This only verifies routing |
| Real Auth, REST, RLS and Storage | All four live cases unrun. Google, TOTP and hosted access unverified |
| Recovery | No real restore. No comparison of the 53 tables, four Player IDs or four anonymous saves in this session |
| Gameplay | Full repository tests, builds, asset audits, 50 scenes, owner QA, historical browser saves and device sync remain open |

No retries or failures in the 19 selected cases. Do not count the unrun suites as passes. Prior newline reconciliation reproduced the 41 recorded hashes using copies. Verify Windows files before use. No narrative or runtime edits. Included logs record this run. Supplemental scripts are supplied separately from application files.

## D1. Windows inventory and setup

Run check-windows.mjs from the unpacked folder with Node 24. It only checks paths and Git status. The two optional arguments are the checkout and backup folder. Retain local changes. Never reset the checkout. Use an isolated copy retaining reviewed local changes and excluding .env files, .vercel links, supabase/.temp, credentials and real player data.

Open Docker Desktop and wait for the local Linux engine. If missing, ask the Windows administrator to enable WSL 2 and install Docker Desktop only if eligible for free use. Otherwise use an approved free Linux Docker Engine host. Do not upgrade subscriptions. Verify docker context show points locally before docker info. Reuse PostgreSQL 17 tools in the prior recovery environment. In the test copy run npm ci, npx playwright install chromium. Use a reviewed Supabase CLI via npx supabase --version. No project link or cloud token is needed for local startup.

## D2. Synthetic backend only

Create an empty directory outside the repo. In it run npx supabase init, set a distinct project_id and enable anonymous sign-ins only in this disposable configuration. Run npx supabase start. The reviewed repo lacks supabase/config.toml. Do not copy the entire migrations folder into auto-start. Do not run reset or db push. Verify the API and DB are loopback-only and the database is new.

Use the exact foundation list in scripts/test-v151-preflight.mjs apply block (17 versions), followed by the six pending versions below and V16. Inspect prerequisites first. Apply only reviewed application migrations through the local migration runner with explicit loopback DB URL and tracked versions. Never replace real auth functions with the PGlite mocks. Provision the five private chapter-01 through chapter-05 buckets and reviewed policies. Use synthetic test content only. Verify readiness and reject missing helper functions or policies.

In a clean test shell set VITE_SUPABASE_URL and QA_DISPOSABLE_ORIGIN to the same CLI-reported http://127.0.0.1 origin, VITE_SUPABASE_ANON_KEY to its local client key, VITE_CLOUD_REGISTRATION_ENABLED=true and V12_LIVE_TEST=1. Clear PLAYWRIGHT_RELEASE_DIR. Do not print keys. Use the original guard and a fresh build. Playwright project production means the local build on port 4174, never the public domain. Confirm this in playwright.config.ts before execution.

~~~powershell
npx playwright test tests/e2e/v12-live-auth-rate.spec.ts tests/e2e/v12-live-chapter1.spec.ts tests/e2e/v12-live-diagnostic.spec.ts tests/e2e/v12-live-existing-save.spec.ts --project=production --workers=1 --retries=0
~~~

Require four executed passes covering throttled refresh, Chapter 1 resume, registration diagnostics and V11 local progress. Separately test two synthetic users through REST, denied cross-user reads and writes, private object access before and after grant and revocation, and actual Google plus admin MFA in an authorized sandbox. Never infer Google recovery from anonymous tests.

## D3. Separate recovery target

Use the local 20261222T010742Z archive. Verify encrypted file hashes against its trusted manifest before decryption. Restore compatible roles, schema and data in the documented backup order into an empty authenticated loopback PG17 cluster with outbound integrations disabled. Follow docs/V151_BACKUP_READINESS_20261221.md for the actual backup formats. Never run synthetic fixtures on this restore. Compare all 53 original table fingerprints in the original timezone, exact four IDs and owners, four saves and revisions, receipts, payment history, entitlements and private Storage metadata. Stop on differences. Repeat the migration sequence below, compare preserved fields and verify all required functions. Keep old-domain storage intact. Do not reassign anonymous saves without proof.

## D4. Regression

Run npm run typecheck, npm run lint, npm test, npm run build, npm run test:public-audit, npm run build:public and npm run test:e2e against isolated targets. Inspect scripts/v16-owner-qa.mjs and scripts/v16-candidate-check.mjs for local prerequisites. Require all 50 scenes, V10/V11 checkpoints, protected packages, measured real save latency and fresh first-run results. Investigate retries and report skips separately.

## E. Staging acceptance after separate approval only

Recheck target qtzltlqzayvcvnsgsdjw, backup, current migration history and pending differences. Apply only reviewed missing versions. Use staging-only OAuth and keys. Never run the four disposable specs on staging. Verify player A creates a profile once, plays Greyhaven, saves a distinct decision and receives server acknowledgement. Record revision and checkpoint without personal data. Log out. On a second physical device with clean storage log in as A and resume the exact decision. Save again and confirm the first device reloads the latest revision. B must see no A data. Verify owner MFA, player denial, entitlement isolation, admin audit trail and network interruption recovery. Stop for any mismatch.

## Production runbook | future authorization only

1. Record deployment ID, immutable build, rollback candidate, inventory and approvals. Confirm Vercel player project, canonical https://www.thearchivegame.space and Supabase pekrbzxfcxtcrdpvvxaw. Verify actual Google redirect allowlist and app callback. Ensure staging credentials are absent.
2. Pause writes, preserve old domain data, take a fresh encrypted DB and Storage backup, verify hashes and independent restore. Capture supabase/rehearsal/snapshot.sql before OAuth or profile calls. Review supabase/v151_preflight.sql results and migration history. Expected baseline is 35, never assume it. Stop if the reviewed dry run differs.
3. Apply only the approved missing migrations with history tracking, checking each result. Expected order under supabase/migrations follows.
- supabase/migrations/202612120001_v13_episode_catalog.sql
- supabase/migrations/202612120002_v13_paid_delivery_access.sql
- supabase/migrations/202612160001_v14_accounts.sql
- supabase/migrations/202612160002_v15_story_platform.sql
- supabase/migrations/202612170001_v15_delivery_boundary.sql
- supabase/migrations/202612170002_v151_release.sql
- supabase/migrations/202612230001_v16_platform.sql

Run supabase/rehearsal/after.sql immediately after 202612170002 and before V16. Require zero findings. After 202612230001 require service-only public.v16_ready() exactly true, seven new history entries, preserved snapshots, private buckets and intact role restrictions. Never rerun applied SQL.

4. Verify VITE_PLATFORM_V16=true, V16_CALLBACK_ORIGIN=https://www.thearchivegame.space, VITE_CLOUD_REGISTRATION_ENABLED=true, matching VITE_SUPABASE_URL and SUPABASE_URL, public client keys, server-only SUPABASE_SECRET_KEY and audited V15_PAID_ASSET_MANIFEST, V15_MANIFEST_SHA256, V151_RUNTIME_MANIFEST, V151_RUNTIME_SHA256. Disable all pilot and preview flags. Admin requires separate hosting configuration.
5. After explicit release approval use the reviewed Vercel build from vercel.json. Do not bypass preflight.

~~~sh
node scripts/prepare-vercel-player.mjs && node scripts/package-v15-private.mjs && node scripts/package-v151.mjs && npm run build:public
~~~

Output directory is dist-ssr/public-soft-launch-candidate. Verify private content exclusion and manifest pins. Promote only the approved artifact. Keep traffic restricted to approved smoke accounts until the two-device test above passes and no save, auth or permission errors remain. Reopen writes gradually and monitor.
6. If any check fails, halt promotion and writes, preserve logs and receipts, revert only to a compatible deployment. Roll back only uncommitted SQL. Recover committed changes in a fresh isolated target, reconcile newer writes and obtain separate cutover approval. Never overwrite live saves with an old dump.

**Decision** NO-GO. Windows recovery, disposable integration, full regression and real identity checks remain prerequisites.
