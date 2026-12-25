# Greyhaven on Firebase: production release

The player site and domain stay on Vercel. Sign-in, profiles, saves, access, orders, staff tools and private episode files use Firebase project thearchive-ad91f. This replaces the hybrid plan in the V17 documents, where Supabase still signed private files.

|Part|Where it lives|
|---|---|
|Site, `/admin`, `/api`|Vercel, from `scripts/vercel-build.mjs`|
|Google sign-in, staff authenticator code|Firebase Authentication|
|Profiles, saves, orders, access|Firestore, reached only through `/api/firebase`. Direct client access is denied.|
|Episode packages and media|Private bucket `thearchive-ad91f-greyhaven-private`. `/api/protected-content` checks access, then signs one file for 120 seconds.|
|Pinned file list|`server/firebaseRelease.mjs`, digests only|

## Release order

1. `npm run firebase:release` rebuilds the packages and the pinned list. The list must match the committed one.
2. `npm run firebase:setup` shows what the live project is missing. `npm run firebase:setup -- --apply` fixes it. It never deletes or overwrites a file and never touches saves.
3. Add the Vercel variables listed in `scripts/vercel-build.mjs`. `FIREBASE_SERVICE_ACCOUNT_JSON` is secret and must never have a `VITE_` prefix.
4. Push to `main`. The build checks Firestore, all 61 private objects and CORS before it publishes. If anything is missing the build fails and the previous site stays live.

`VITE_BACKEND` selects the whole path. Without it, the previous Supabase build runs.

## Existing saves

Nothing in Supabase is changed or deleted. Firebase saves use a separate browser store named with the Firebase project and account, so a save already in a player's browser is neither opened nor overwritten. Old anonymous saves are not attached to a Google account automatically, because no proof of ownership exists. See `V17_LEGACY_MIGRATION_PLAN.md`.

## Paid episodes

Episode 1 is free. Episodes 2 to 5 open when staff have granted the episode and verified completion of the one before it, in `/admin/entitlements`.

## Rollback

Use Instant Rollback in Vercel to return to the previous deployment. Keep the Firestore data: saves made after the switch exist only there.
