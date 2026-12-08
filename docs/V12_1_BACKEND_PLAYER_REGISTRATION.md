# V12.1 backend and player registration

Status: partial foundation only; registration and synchronization are NOT connected to gameplay. Not ready for V12.2 or public launch.

The initial SQL migration drafts define the requested core tables, ownership foreign keys, event deduplication, deny-by-default row-level security and narrowly scoped authenticated start-game, name and revision-checked save functions. It derives identity from auth.uid(), creates one player per Supabase auth user, and uses a caller-provided request UUID for idempotent playthrough creation. It is not deployed or tested against a Supabase project. The display code is generated as GH- plus a padded database sequence; sequence values need not be gapless.

Missing: client authentication and persistent session, name update, save sync and conflict recovery, existing-save migration, progress and event integration, privacy notice, security/integration tests and end-to-end verification. The RPCs are not a complete API; their behavior is not yet validated against Supabase Auth and a deployed database. Do not apply these migrations to production until database and authorization tests pass and the service architecture has been reviewed. Existing IndexedDB data and gameplay were not modified by this work. Chapters 2–5 remain exposed in client code.


## Continuation — 8 December 2026

Additional draft migrations add restricted progress logging, completion deduplication and a name-update receipt without copying names into analytics. `src/backend/playerBackend.ts` supplies a Supabase adapter for anonymous sessions and the draft RPCs; callers must explicitly opt in to creating a new identity, and missing existing sessions are errors. It is not wired to the game. It does not implement a durable offline queue, conflict UI, automatic existing-save migration, lifecycle tracking, or reliable analytics delivery. The player-provided progress API is telemetry, not proof of entitlements, payment, chapter authorization or story completion.

The five migrations were executed on local PGlite PostgreSQL with stubbed Supabase auth roles. Focused tests cover anonymous owner binding, retry, duplicate names, save revisions and owner isolation; PGlite does not validate Supabase Auth, networking, RLS deployment settings or production concurrency. No database has been deployed. Continue treating migrations as drafts and do not launch them in production without security review and full integration tests.


A separate IndexedDB save outbox draft has been added in `src/backend/saveOutbox.ts`: it retains failed requests and retries their original idempotency IDs, scoped by player and playthrough. It is not integrated with the existing save store. Multi-tab behavior, confirmed revision assignment, conflicts, identity recovery and local-to-server migration still require integration and verification before use.

The focused continuation tests passed 17/17 across the backend adapter, PGlite migrations, save outbox and WhatsApp message helpers. This covers five local draft migrations with mocked auth, not a live Supabase instance. The save outbox is still disconnected from gameplay.

