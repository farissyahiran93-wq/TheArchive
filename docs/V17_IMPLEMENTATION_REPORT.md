# TheArchive V17 Firebase implementation report

**NO-GO for production.** The local player and staff portals run against the Firebase emulators. Supabase recovery, existing release evidence and all unresolved real saves remain in place. No live database operations, published rules, deployment, billing changes, owner bootstrap against live Firebase, commit or push occurred.

## 1. Local implementation

The V16 portal, private episode adapter and registration journal use a selectable Firebase bridge. The verified server API handles profiles, story checkpoints, orders and administration. A separate loopback service admits the free opening by approved asset ID. The production default remains unchanged. No dialogue, gameplay, sound, subtitle, image, video or campaign edits were required.

## 2. Changed files

|Area|Files|
|---|---|
|Configuration|.gitignore, .env.firebase.example, package.json, package-lock.json, firebase.json, firestore.rules, firestore.indexes.json, vite.config.ts|
|API and server|api/firebase.mjs, api/admin-overview.mjs, api/protected-content.mjs, server/firebaseAdmin.mjs, server/firebaseAccess.mjs, server/firebasePlatform.mjs, server/firebaseSave.mjs, server/protectedDelivery.mjs|
|Player|src/Account.tsx, src/backend/playerBackend.ts, src/platform/{firebase.ts, firebase.test.ts, google.ts, Library.tsx, runtime.ts, storageKey.ts, storyService.ts}|
|Staff|src/admin/{AdminApp.tsx, PlatformConsole.tsx, FirebaseConsole.tsx, admin.css}|
|Build and checks|scripts/{audit-public-soft-launch.mjs, verify-v151.mjs, package-v151.mjs, prepare-vercel-player.mjs, v16-candidate-check.mjs, v16.node.mjs}, scripts/v17-{audit-inventory,audit.node,browser,emulator,inventory,local,rehearsal,staff}.mjs|
|Evidence|The V17 Markdown reports, V17_DEPENDENCIES.json, V17_MIGRATION_MANIFEST.json and V17_PUBLIC_DEMO_INVENTORY.json|

The owner's untracked V16 validation folder and ZIP were preserved. The generated module graph and QA screenshot were returned to their original contents after testing. The demo server and both Firebase emulators were stopped.

## 3. Dependencies

npm installed firebase 13.5.1 and firebase-admin 14.7.0. Admin imports are server or operator only. Local tests used Node 26.4.0, Java 21 and Firebase CLI 15.27.0. Docker, a Supabase instance, Firebase Functions and paid Storage were unnecessary.

## 4. Supabase coverage

The [dependency map](V17_FIREBASE_ARCHITECTURE.md) and [inventory](V17_DEPENDENCIES.json) cover 127 source and deployment references, 44 SQL functions and seven Supabase environment variable names. Firebase replaces the account, save, admin and manual commerce operations in the selected path. Legacy V12–V16 services and recovery remain available. Supabase private object signing remains a deliberate dependency for a future hybrid deployment. The deployment preflight refuses Firebase before calling the previous readiness endpoint.

## 5. Authentication

Mock Google credentials, concurrent first login, stable TA identifiers, profile editing, persisted reload, logout, unauthorized staff access, owner routing, Player ID search and return to player view passed. One emulator-only tab subject was reused in a separate desktop browser to test restoration. External browser requests were blocked. The initial popup needed Google's external script, so isolated tests use a labeled simulated credential. [Live Google authentication](https://firebase.google.com/docs/auth/web/google-signin), real mobile popup behavior, token expiration and domain configuration still require independent validation.

## 6. Firestore

The [schema](V17_FIRESTORE_SCHEMA.md) uses one database, UID-scoped records, unique ID reservations, independent progress and receipt paths, operator registry, reviewed completions, audit logs and products. Authenticated direct client reads and writes were denied in rules tests, including direct personal access. Server operations derive the caller from a verified token. Firestore document IDs provide pagination. Snapshot bytes are unindexed.

## 7. Cloud save

The [benchmark](V17_CLOUD_SAVE_ARCHITECTURE.md) covers real early, middle and late QA checkpoints plus the 5,450,875-byte historical V10 copy. V10 initially failed the size guard. Compressed transport and Brotli storage restored it exactly at 53,910 stored bytes. A lost acknowledgement replay returned the original revision. Two writers racing on one revision produced one success and one conflict. Starting offline and reconnecting produced a confirmed save restored in an empty second browser. Oversized states retain local recovery and require manual review. No chunk pointer is used.

## 8. Administrative permissions

The [role guide](V17_AUTHENTICATION_AND_ROLES.md) and [management guide](V17_ADMIN_MANAGEMENT.md) describe trusted claims, active registry matching and the manual bootstrap. Emulator tests rejected unauthorized users, mismatched claims, suspended accounts and admin-only attempts to change owner settings. Staff MFA remains a hard live gate. No first-user privilege or self-promotion is implemented.

## 9. Manual payments

The [review workflow](V17_PAYMENT_AND_ENTITLEMENT.md) froze prices and bundle coverage in synthetic orders. Tests covered self-review denial, approval, rejection, duplicate payment reference rollback, bundle grants, replay after revocation, search and aggregate revenue. No money moved.

## 10. Story isolation

The synthetic fixture used the V16 save contract. Paid access without a grant and invalid scene positions were denied. New-game restart, stale restart rejection, story-specific settings, account separation and preservation of Greyhaven progress passed. No Apartment 308 content was added or changed.

## 11. Legacy recovery

The [migration plan](V17_LEGACY_MIGRATION_PLAN.md) uses historical authorized restore evidence. The [manifest](V17_MIGRATION_MANIFEST.json) retains four unresolved anonymous saves, four original Player IDs and two Google identities without profiles. Zero real mappings. A synthetic rehearsal rejected insufficient proof, preserved an approved historical ID and refused replays or collisions. The rehearsal is separate from any future live import.

## 12. Security findings

The [V17 public release audit](V17_PUBLIC_AUDIT.md) passed for the pinned local Firebase player. The first attempt compared Firebase to the V15.1 Supabase shell and failed. The new demo profile retains the original baseline, protected manifests, source restrictions and historical fingerprints. It checks 944 inputs, 38 third-party files, three virtual helpers and 71 outputs. The supplemental asset check verified 41 unchanged migrations, 19 player source modules and 61 private assets. No Firebase Admin module or private key marker appeared in the player graph. The signing test used a fake storage endpoint. Access failed before independent completion and after revocation. Production credentials and release bytes have not been reviewed.

## 13. Regression evidence

|Check|Result|
|---|---|
|npm run typecheck, npm run lint, npm run build|Passed|
|npm test|1,972 passed in 158 files, including all 50 position mappings and project isolation|
|Firebase emulator and migration rehearsal|Passed with synthetic accounts, the controlled historical fixture and simulated commerce|
|Offline mobile-sized Chrome to fresh desktop context|Confirmed save, restore, logout, staff denial, owner redirect, lookup and player view passed|
|Private owner QA|Unauthenticated entry denied, authenticated launcher and all five hashes passed|
|Audit and deployment guard tests|17 passed, including new tamper and dependency provenance checks|
|Public Firebase demo audit|Passed in the local player build. Production remains unapproved.|
|Full Playwright rerun, four workers|317 cases. 308 passed, 5 failed around a system suspension and 4 live-only tests skipped.|
|Targeted retry, two workers|All 5 affected tests passed against the same local production build. 313 distinct passes across both runs.|

The initial run had four intermittent compatibility failures. The compatibility QA server now disables file watching and hot reload to prevent edits from resetting an active phone. The Playwright fixture graph is isolated from the Firebase and historical graphs. V7 Ms. onboarding and Scenes 02, 03 and 04 all passed within the new full run. No assertions, timeouts, gameplay or access checks were relaxed. The private V13 route covered all 50 scenes and reload. V10 and V11 each reopened the earned IndexedDB checkpoint and completed Chapter 5.

The earlier partial run stopped before completion. Its results were excluded. The replacement run enabled all six optional local diagnostics with V12_LONG_CHECKPOINT, V13_SAVE_STRESS and V13_SAVE_INTERRUPT. During execution Chrome reported ERR_NETWORK_IO_SUSPENDED and elapsed time jumped by roughly 14.5 hours. Two V10 checkpoint cases, the draft retention case, V13 New Game and the complete first episode passed on retry with the same assertions and time budgets. Neither long checkpoint retry recorded a quota error. A peak IndexedDB operation of about 2.2 seconds remains a performance concern. The five retry names matched the full run’s five failures exactly. The four skipped cases require a live Supabase test endpoint for auth rate limiting, Chapter 1 sync, diagnostics and existing-save registration. V12_LIVE_TEST stayed disabled. This was not a clean single pass.

Local evidence is under dist-ssr in v17-full-local.log, v17-suspend-retry.log, v17-rerun-{types,lint,build,unit}.log, v17-reviewed-build.log and v17-reviewed-tests.log. Earlier Firebase-specific evidence remains in v17-final-browser.log, v17-isolation.log and v17-qa.log. The general Playwright projects use local fixtures. The Firebase demo browser coverage is separate.

## 14. Remaining blockers

- Review the exact production build inventory, establish same-origin routing for both portals and replace deployment readiness checks.
- Live Google consent, redirects, expiry, real mobile devices, staff second factor and reviewed operator provisioning.
- Real private storage signing, ticket expiry, production load, abuse limits, Spark quota headroom and restoration at the largest supported payload.
- Independent identity ownership, a reviewed importer and reconciliation of conflicting profiles or purchases. No current anonymous save has a verified new owner.
- A single complete Firebase playthrough of all paid episodes is outside the free-opening demo. Full private asset replacement without billing remains unresolved.
- Confirm uninterrupted repeatability on a stable host and run live-only checks solely in a separately authorized disposable environment.

## 15. Owner actions

Use the [local setup](V17_FIREBASE_SETUP_GUIDE.md) for a disposable review. Confirm the registered web configuration, select a staff assurance solution within the cost constraint, decide the private hosting strategy and review evidence for each historical identity. Provision credentials only through a trusted secret manager after separate approval. The [runbook](V17_FIREBASE_DEPLOYMENT_RUNBOOK.md) covers host configuration, rules publication, cutover and rollback.

## 16. Decision

**GO for isolated local review only. NO-GO for migration or deployment.** Keep production frozen to this task until separate authorization and resolution of the release gates.
