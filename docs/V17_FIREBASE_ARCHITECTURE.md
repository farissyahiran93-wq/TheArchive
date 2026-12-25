# V17 backend boundary

Local migration candidate only. The default remains Supabase for recovery. Choose exactly one client with VITE_BACKEND and set ARCHIVE_BACKEND identically for API routes. Firebase sessions never exchange tokens with Supabase Auth or invoke a SQL mutation. The legacy RPC names in the client are a compatibility contract for the V16 shell and pinned runtime. The bridge implements only their consumed methods. The SDK type assertion is localized in src/platform/firebase.ts. Invalid configuration fails closed. Never serve an old shell against a newly switched deployment.

## Dependency map

|Area and existing implementation|Decision|Firebase path|
|---|---|---|
|Account.tsx, platform/google, PKCE callback, session restore|REPLACE|Google provider, persistent Auth session, refreshed ID token, verified API, explicit logout|
|backend/config, resilientAuthFetch, playerBackend anonymous registration, PrivateQA OAuth|RETIRE AFTER VERIFIED MIGRATION|Legacy recovery only. Firebase player client requires a bound account. Use local QA independently.|
|V12 player RPCs, V14 profiles and GH identifiers|ADAPT|firebasePlatform principal, unique playerIds reservation, verified migration only|
|registrationQueue, syncJournal, sameJson, game/save, accountScope|KEEP|Durable registration, request IDs, acknowledged revisions and recovery in the existing UID scope|
|V12 events, interest and name RPCs|ADAPT|Private events and preferences, no completion authority|
|V15 and V16 saves, receipt tables, playthrough list|REPLACE|firebaseSave, one current pointer per story and earlier runs retained. The runtime list projects the current run only.|
|V16 manifests, registry, additional adapters, Library|KEEP|Compiled allowlist intersected with published database versions|
|V13 release policy, V15 entitlements, V151 runtime and V16 ticket|REPLACE|firebaseAccess checks active profile, publication, release, previous verified completion and grants|
|V16 orders, decisions, console, V14 metrics, player management|ADAPT|Role-gated management, aggregates, paged records, atomic review|
|api/admin-overview, legacy password/TOTP, tester pilot|RETIRE AFTER VERIFIED MIGRATION|Separate legacy service. Remove legacy endpoint routing and credentials before cutover.|
|runtimeManifest, v15Manifest, protectedDelivery, chapter-01 through chapter-05 buckets|KEEP|Pin hashes and short-lived signed URLs. Only object signing still needs the private Supabase storage service in the proposed hybrid.|
|supabase/migrations, SQL fixtures and PGlite|KEEP|Read-only reference and legacy regression coverage|
|prepare-vercel-player, staging scripts, inventory tooling, deployment checks|ADAPT|Legacy readiness RPC and release inventory still block deployment. Demo checks never replace publication review.|
|Playwright fixtures, v16 acceptance, database and delivery tests|KEEP|Supplement with emulator, rehearsal and browser tests|

See V17_DEPENDENCIES.json for the file inventory. V15_1_RELEASE_READINESS, V151_BACKUP_READINESS_20261221, V16_ARCHITECTURE_GAP_ANALYSIS and the owner’s V16_IMPLEMENTATION_AND_VALIDATION_REPORT informed this design. The supplied V16 runbook remains legacy recovery material. Its Docker and live Supabase checks are outside the demo path.

## Adding a story

Review a typed Manifest in src/platform/manifest.ts. Register a unique slug, ID, compiled adapter and version in platform/integrations.ts. Add a reviewed stories document and per-episode version and digest. Keep packages private. Supply a save schema, quotas, free count and explicit release flags. Test a fresh run, retry and account switch alongside Greyhaven. The synthetic fixture is test-only. Apartment 308 is untouched.

## Protection and cost

The demo only serves authenticated Episode 1 on loopback. Episode 2–5 never enter the player build. The future hybrid checks Firebase before signing the existing private object for 60 seconds. It requires continued availability of the original buckets. Firebase Storage requires billing under the [Storage policy](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024). Proxying large video through functions faces [Vercel payload limits](https://vercel.com/docs/functions/limitations) and bandwidth constraints. No verified zero-cost full replacement exists here. No storage migration, plan change or private object upload occurred.
