# Environment setup and separation

## V16 local implementation · 23 December 2026

Use one disposable project for validation. Do not use an existing staging or production project. Configure Google on Supabase and allowlist the exact player root and /admin callback on the same test origin. Enable TOTP. Build the player and admin shells separately. Route /admin to the console and resolve its hashed assets on the same origin. Never copy the console into the player build. Set VITE_PLATFORM_V16=true, VITE_CLOUD_REGISTRATION_ENABLED=true, VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to disposable values. Only the server receives SUPABASE_SECRET_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and the two private manifests and pins. Never use production secrets in test builds.

Follow the migration order in the consolidated report. Check five private chapter buckets and both restrictive policies. Publication is separate from migration. Seed a synthetic operator only by a trusted isolated operation. Verify readiness before a release. For the four live tests set QA_DISPOSABLE_ORIGIN exactly to the disposable project URL, use the matching public build variables and V12_LIVE_TEST=1 with a fresh build and no PLAYWRIGHT_RELEASE_DIR. The test guard rejects both protected references. Do not enable these flags in normal E2E.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


**Planning only.** No project creation, new keys, authentication changes, SQL execution or subscription upgrade in V16 A/B.

| Surface | Expected backend | Allowed activity |
|---|---|---|
| Unit and SQL simulation | In-memory PGlite and generated fixtures | Offline tests with explicit claims and known limitations |
| Isolated browser | Disposable Supabase Auth, PostgreSQL, PostgREST and Storage | Synthetic OAuth callbacks, linking and live-write tests only after provisioning |
| Staging | thearchive-staging, qtzltlqzayvcvnsgsdjw | Preserve existing data. No V16 acceptance until separate authorization |
| Production | thearchive-greyhaven, pekrbzxfcxtcrdpvvxaw | Read-only audit. No deployment or migration |

## Configuration inventory

vercel.json runs scripts/prepare-vercel-player.mjs, package-v15-private.mjs, package-v151.mjs and build:public. Hosting root is dist-ssr/public-soft-launch-candidate. Never serve the parent or local QA root. Root responses use no-store. The Vercel the-archive metadata check returned ten production settings, nine encrypted and SUPABASE_SECRET_KEY sensitive. No values were decrypted. Presence cannot establish current key validity. No verified preview binding in this listing.

| Variables | Where used | Verification needed before release |
|---|---|---|
| VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_CLOUD_REGISTRATION_ENABLED | Public client | Exact expected project, HTTPS, publishable client key only, correct registration mode |
| SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY | Server | Same project as client, independently validated with user-scoped calls |
| SUPABASE_SECRET_KEY | Server handlers only | Distinct from public key, restricted to server environment, minimum effective grants |
| V15_PAID_ASSET_MANIFEST, V15_MANIFEST_SHA256 | Server and build | Byte digest equals reviewed inventory and provisioned objects |
| V151_RUNTIME_MANIFEST, V151_RUNTIME_SHA256 | Server and build | Same release as graph, paid manifest and actual runtime |

Preflight checks Google provider visibility and rejects owner/pilot flags. It cannot prove OAuth callback allowlists, deployed RPC availability or restore behavior. Google login succeeded in the reported incident but the profile call could not resolve. Treat those as different checks. src/Account.tsx requests location.origin followed by /. On each environment verify the actual app origin and return path against the Supabase redirect allowlist, and the provider callback against the correct project Auth callback. Require exact approved origins, PKCE state validation and no arbitrary next URL. Hosted values and provider console redirects still need authenticated verification.

## Proposed setup sequence

1. Use clean, separate workspaces and secret stores. Pin backend and build target to an environment allowlist before opening a session. Public variables are visible to users. Never put elevated keys into VITE variables, logs, traces or fixtures.
2. Provision a disposable target only under an approved cost and isolation plan. Apply reviewed migrations in order to synthetic data. Configure only disposable OAuth and operator identities. Keep outbound payment, email and webhook effects disabled or sandboxed.
3. Validate fresh and upgraded fixtures separately. Reject accidental production and staging origins in browser automation. The V12 harness requires QA_DISPOSABLE_ORIGIN and explicit public variables. Rehearse with a fresh build and no production environment files.
4. Compare history, function signatures, owners, grants, RLS, bucket visibility, callback settings and release pins with the target inventory. Stop on drift. Reuse approved SQL files. Never relink the primary workspace for convenience.
5. For staging and production use separate approvals, reviewed deployment metadata, fresh recovery evidence and the [runbook](DEPLOYMENT_AND_RECOVERY_RUNBOOK.md).

The earlier local PostgreSQL clone supports SQL verification only. A complete local provider stack was unavailable. Do not use existing owner projects to fill this gap.
