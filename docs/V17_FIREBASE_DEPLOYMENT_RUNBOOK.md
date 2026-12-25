# Release lock

NO-GO. These are future operator instructions. Deployment, live imports, provider changes, bootstrap and rule publication each require separate owner approval.

## Environment

In Vercel → Project → Settings → Environment Variables scope each value to the specifically approved environment. Keep preview, tests and production separate. Never use a live project for CI.

|Variable|Future value|
|---|---|
|VITE_BACKEND and ARCHIVE_BACKEND|firebase|
|VITE_FIREBASE_API_KEY and VITE_FIREBASE_APP_ID|Exact registered web values from Firebase Console, not supplied here|
|VITE_FIREBASE_PROJECT_ID|thearchive-ad91f|
|VITE_FIREBASE_AUTH_DOMAIN|thearchive-ad91f.firebaseapp.com|
|VITE_FIREBASE_STORAGE_BUCKET|thearchive-ad91f.firebasestorage.app, metadata only|
|VITE_FIREBASE_MESSAGING_SENDER_ID|884038035573|
|VITE_PLATFORM_V16 and VITE_CLOUD_REGISTRATION_ENABLED|true|
|FIREBASE_SERVICE_ACCOUNT_JSON|Sensitive server-only service account JSON matching the approved project. Provision least privilege for Auth verification and Firestore. Keep custom claim administration on a separate trusted workstation.|
|VITE_FIREBASE_LIVE and ARCHIVE_FIREBASE_LIVE|Keep absent until approved. Both require the value approved for live activation.|
|VITE_SUPABASE_URL|Pinned existing private object origin for signed URL validation|
|SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY|Existing object signing service only, server scope. Restrict signing access before release.|
|V15_PAID_ASSET_MANIFEST, V15_MANIFEST_SHA256, V151_RUNTIME_MANIFEST, V151_RUNTIME_SHA256|Independently reviewed private release manifests and digests|

Remove emulator host variables from all hosted environments. Do not expose FIREBASE_SERVICE_ACCOUNT_JSON, storage signing material or privileged credentials through VITE_ variables. Rotate secrets after suspected exposure. Never enable anonymous signup, tester pilots or owner preview.

## Before approval

1. Complete [console verification](V17_FIREBASE_SETUP_GUIDE.md), resolve staff MFA without a paid upgrade, test Google popup cancellation, session expiry and return on www.thearchivegame.space, the apex domain and real devices under separate authorization. Do not reuse Supabase OAuth callbacks for Firebase.
2. Review the release inventory, environment-specific runtime hashes, paid asset lineage, service permissions, quota alarms and rollback artifacts. Current vercel.json still runs the legacy Supabase readiness gate. Replace it only after an independently reviewed Firebase readiness check exists. Preserve the existing V15.1 audit. Never set the default private build as the publishing root.
3. Configure a reviewed same-origin router for /login, /home, /my-cases and /profile to the player index. Route /admin and /admin/* to the separate staff build under /admin/ and preserve API paths. Keep private packages outside both outputs. The demo server illustrates the split. Production routing is unconfigured.
4. After explicit authorization, from a reviewed checkout verify the project ID and run firebase deploy --only firestore:rules,firestore:indexes --project thearchive-ad91f. Inspect the resulting deny rules and index state before allowing traffic. No functions or Hosting deployment is required.
5. Freeze legacy writes and orders. Capture and verify fresh backups, then follow the [migration procedure](V17_LEGACY_MIGRATION_PLAN.md). Rehearse the mapping importer in isolation first. Verify signed runtime and media grants, expired tickets, transaction conflicts and two-device continuation. Bootstrap using the [role procedure](V17_AUTHENTICATION_AND_ROLES.md) only after the staff assurance gate works.
6. Switch the complete reviewed client and API deployment together. Reject stale clients, keep legacy writes frozen, monitor failures and reconcile revisions. Verify all 50 scenes, finances and protected access before broader release.

## Rollback

Freeze intake on both sides. Preserve all post-cutover Firebase saves, requests, payments and audit records. Compare them against the cutoff ledger. Reconcile divergent revisions with owner oversight before restoring writes. Redeploy the previous immutable frontend and API pair with its previous environment, original origin and Supabase configuration. Disable both Firebase activation flags. Verify original session restoration, access denials and known receipts. Keep Firebase deny rules, data, legacy keys, backups and private assets intact.
