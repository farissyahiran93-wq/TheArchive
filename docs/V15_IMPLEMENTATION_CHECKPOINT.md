# TheArchive V15 platform checkpoint

Local development only. The public candidate remains blocked. No hosted schema, release, payment or APK changes.

## Platform

The V15 player entry is the public-soft-launch target. The default development and internal playthrough targets retain the existing private V13 engine and are unsuitable for public hosting. The public flow uses the existing Google PKCE session, V14 identity and onboarding. After a profile is restored, Home shows the permitted catalog. My Cases uses the latest local position or the server playthrough summary. Profile contains the permanent GH identifier, name, avatar, account dates and access. Existing and new players use the same GH format.

The platform code is in `src/Account.tsx`, `src/platform/Library.tsx`, `src/platform/stories.ts` and their stylesheets. The registry contains safe discovery metadata. The Greyhaven cover reuses the existing investigation-room poster. The two upcoming slots are static and have no routes. The selected story opens the existing GameEntry and MainMenu. Back to TheArchive waits for pending device writes, checks for errors and returns to Home. Cloud uploads remain asynchronous. Chapter access opens the account details on demand. Existing dialogue, Cipher, media and character state remain in Greyhaven.

## Deployment and data

1. Follow the staging and Google instructions in V14_IMPLEMENTATION_CHECKPOINT.md. Back up auth, saves, entitlements and audit records before a coordinated database and client rollout. Run the V14 migration first. Apply `supabase/migrations/202612160002_v15_story_platform.sql` only after deployment approval.
2. Check representative existing account IDs, playthroughs, save revisions and grants before and after migration. Legacy playthrough, grant and trusted completion tables are constrained to Greyhaven. Their existing foreign keys carry save ownership. The owner-only local key remains reserved for Greyhaven. Unowned local saves are not imported. Other stories use distinct owner/story keys and separate story_saves and story_grants rows. The write RPC checks story, episode access, owner and revision. Save JSON never authorizes delivery.
3. Deploy the compatible admin, protected endpoint and client together after review. The V14 change RPC loses direct authenticated execute. The V15 admin wrapper requires a story ID and MFA. The endpoint treats omitted story on historical requests as Greyhaven and rejects any other title. Paid requests additionally use v15_delivery and trusted V13 completion checks. No new paid content has been published.
4. For rollback, disable writes, retain new tables and records, restore the prior client and endpoint together, and restore authenticated execute on v14_change only for the previous MFA admin workflow. Preserve story data and audit history. Do not flatten future saves into V14.
5. In the restricted admin dashboard, view the story catalog and change display order. In Player Management search by player ID, review Greyhaven progress and payment history, verify payment externally, enter reference and remark, then confirm the named story and episode changes. Catalog order does not publish a title.
6. For private QA use the isolated project and V14 instructions. Only the Greyhaven QA build should use the private entries for scenes 1, 11, 21, 31 and 41. Do not copy those files to the public origin. No real QA fixtures were provisioned during this task.

## Adding a future investigation

Register its public metadata and independent lazy entry, then insert a matching catalog record initially in draft. Supply a versioned snapshot adapter using storyStorageKey and the v15_read_save and v15_write_save RPCs. Wire its progress and episode labels to the profile, admin and case views. Reuse the platform identity and generic v15_admin_change function. Add a protected delivery adapter with a title-specific manifest, trusted progression verifier and explicit publication policy. The current endpoint deliberately permits Greyhaven only. Do not import private scripts into the catalog. Test cross-story grants, ownership, revocation, stale writes, completed saves and the release audit before enabling the title.

## Remaining acceptance work

V14 still requires live Google provider configuration, authenticated staging tests, real cross-device and account-switch checks, verified completion production, protected Episodes 2–5, and reviewed QA fixtures. V15 still needs staging migration and rollback rehearsal, end-to-end admin/payment and restricted content verification, QA start verification and a passing public artifact review. The only real story is Greyhaven. Additional titles require their own UI and delivery adapters. The synthetic story exists in tests only.

## Verification on 16 December 2026

- V14 baseline was 1,939 tests. V15 passed 1,942 tests across 153 files. The local PostgreSQL role test applies V14 then V15, preserves the ID and grant set, exercises MFA, denies player catalog changes, tests payment history, isolates synthetic-story access in both directions, rejects stale revisions and checks cross-account reads. These tests use local claims.
- Typecheck passed. Lint passed with three warnings. Private production and private QA builds passed. The public build compiled and failed its release audit. The 11 independent audit regression tests passed.
- Public artifact review counted 254 unauthorized or unclassified modules, 82 missing or changed content entries, 14 missing or changed artifact entries and four stale inventory entries. The reviewed protected inventory for Episodes 2–5 is incomplete. The four QA sentinel strings were absent from the generated public JavaScript. This does not establish full artifact safety.
- Four browser checks passed for the public Google gate and simulated callback on 360 and 1280 pixel layouts. The tests exercised name setup, returning session, Home, disabled placeholders, My Cases, Profile, opening Greyhaven, back navigation, New Game, phone unlock, reload, cancelling a replacement and continuing. External authentication requests were intercepted. Screenshots are in dist-ssr/v15-home-360.png and dist-ssr/v15-home-1280.png.
- Four private mobile checks passed at 320, 360, 390 and 430 pixels. Browser tests were targeted. Live Google sign-in and real payment actions were not performed.
- The private V13 canonical regression passed New Game through Scene 50 and reload in 10.9 minutes. Including the four mobile checks and four public browser checks, all nine targeted Playwright tests passed. The full narrative run used a private build with no hosted login or paid delivery.
