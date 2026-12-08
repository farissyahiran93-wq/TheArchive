# V12.2 — Chapter release control

Status: not implemented. Chapters 2–5 remain present in client code and public assets, and are not protected by server-side content isolation. Client state cannot enforce release permissions. Do not market this build as a controlled soft launch.

## V12.2 initial foundation — not a release gate

Migration `202612080026_chapter_access_foundation.sql` is a local draft, not applied remotely. It defines release states, separate chapter/full-game/tester entitlements, admin identities, audit/configuration tables, RLS with no public table grants, and an ownership-scoped access-decision RPC. Initial rows designate Chapter 1 public/free and Chapters 2–5 coming soon. A local PGlite test confirms full-game entitlement does not override coming soon, tester permission is chapter-specific, and direct table access is denied.

This migration is not connected to gameplay or an admin interface. It does not guard narrative progression, APIs or media delivery; Chapter 2–5 code and assets remain public in existing builds. There is no MFA/admin mutation path, signed media, interest capture or chapter ending change. Do not deploy, apply this draft, expose the game publicly, or describe chapters as protected until content isolation and authorization are implemented and independently tested. Previously published bundles cannot be recalled by this work.

A second local-only draft migration, `202612080027_chapter_admin_draft.sql`, adds an audited release-status mutation. The PGlite test rejects missing roles, anonymous identities and `aal1`, and accepts an active admin with `aal2`, writing an audit record. This tests policy logic with stubbed auth claims, not a deployed Supabase MFA flow. Neither chapter migration has been applied remotely. There is no content-delivery authorization or integrated admin login, so the implementation is not ready for V12.3 or public release.
