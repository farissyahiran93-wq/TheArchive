# V12.1 backend and player registration

Status: partial implementation. Registration, name, local-to-cloud save and telemetry hooks are staged behind a disabled development flag. Real database verification, restoration and conflict handling remain incomplete; not ready for public launch.

The initial SQL migration drafts define the requested core tables, ownership foreign keys, event deduplication, deny-by-default row-level security and narrowly scoped authenticated start-game, name and revision-checked save functions. It derives identity from auth.uid(), creates one player per Supabase auth user, and uses a caller-provided request UUID for idempotent playthrough creation. It is not deployed or tested against a Supabase project. The display code is generated as GH- plus a padded database sequence; sequence values need not be gapless.

Still missing or unverified: real-project authentication and persistence, safe cloud-to-local restoration and conflict resolution, existing-save migration, comprehensive analytics verification, security/integration tests and end-to-end verification. The RPCs are not a complete API; their behavior is not yet validated against Supabase Auth and a deployed database. Do not apply these migrations to production until database and authorization tests pass and the service architecture has been reviewed. Existing IndexedDB data and gameplay were not modified by this work. Chapters 2–5 remain exposed in client code.


## Continuation — 8 December 2026

Additional draft migrations add restricted progress logging, completion deduplication and a name-update receipt without copying names into analytics. `src/backend/playerBackend.ts` supplies a Supabase adapter for anonymous sessions and the draft RPCs; callers must explicitly opt in to creating a new identity, and missing existing sessions are errors. It is not wired to the game. It does not implement a durable offline queue, conflict UI, automatic existing-save migration, lifecycle tracking, or reliable analytics delivery. The player-provided progress API is telemetry, not proof of entitlements, payment, chapter authorization or story completion.

The five migrations were executed on local PGlite PostgreSQL with stubbed Supabase auth roles. Focused tests cover anonymous owner binding, retry, duplicate names, save revisions and owner isolation; PGlite does not validate Supabase Auth, networking, RLS deployment settings or production concurrency. No database has been deployed. Continue treating migrations as drafts and do not launch them in production without security review and full integration tests.


A separate IndexedDB save outbox draft has been added in `src/backend/saveOutbox.ts`: it retains failed requests and retries their original idempotency IDs, scoped by player and playthrough. It is not integrated with the existing save store. Multi-tab behavior, confirmed revision assignment, conflicts, identity recovery and local-to-server migration still require integration and verification before use.

The focused continuation tests passed 17/17 across the backend adapter, PGlite migrations, save outbox and WhatsApp message helpers. This covers five local draft migrations with mocked auth, not a live Supabase instance. The save outbox is still disconnected from gameplay.


## Approved-stack continuation

The undeployed draft registration now uses the authenticated Supabase user UUID as `players.id` for new accounts, with the separate GH identifier retained. A sixth draft migration adds owner-scoped profile and playthrough reads. `SyncJournal` persists the exact in-flight request and confirmed server revision, coalesces later snapshots, and retains conflicts for review; local tests exercise offline retries and concurrent flushes. The journal and profile methods are not wired into New Game, save writes or returning-player restore. Existing IndexedDB saves are unchanged. Older database rows from any prior experimental deployment need an explicit migration plan; these migration edits must not be applied blindly to a deployed database.

The Vercel project lookup returned 403 for the existing `afs7` scope; the connector requires team authorization before project configuration can be inspected. No hosting changes or deployment were made.

The latest local run executed all six draft migrations in PGlite and focused tests for the configuration guard and sync journal. The full unit run passed 1,812 tests before the newest configuration tests were added; the focused backend tests passed 16/16. Lint and production build passed, with a bundle-size warning. These results do not establish Supabase Auth, real network, CAPTCHA, optional account linking, cloud gameplay integration, admin MFA, or production readiness.

The final focused backend run passed 16/16 including all seven local draft migrations. Targeted opening browser tests passed 2/2. These tests do not constitute the requested Chapter 1 cloud-save playthrough. The full browser regression remains incomplete. A prior full unit run passed 1,812/1,812 before the final configuration tests and seventh migration were added; those changes were covered by the focused run.

## Actual project integration — 8 December

The user-supplied project URL and publishable key are configured in ignored `.env.local`. Auth settings were reachable and reported anonymous users and email enabled. The `v12_current_profile` REST RPC returned PGRST202/404, so the remote database has not exposed the V12 functions. No privileged credentials were obtained and no remote migrations were applied.

New Game now optionally records a stable registration request in the local save; when the development switch `VITE_CLOUD_REGISTRATION_ENABLED=true` is set, the application attempts queued registration, synchronizes the delivered player name, stages cloud saves after local writes, and queues chapter/scene receipts. The switch is **true** in ignored `.env.local` for local development; the committed example remains false, and public release remains blocked on abuse controls and recovery. Replayed or restored historical local snapshots have their cloud registration marker removed to prevent them overwriting a newer cloud save. Existing older saves without a marker remain local.

Limitations: cloud retries are currently triggered on entry or reconnect; there is no player-facing conflict resolution or reliable retry status, no automatic restoration from cloud, no linking of pre-existing local saves, TRACE telemetry has been implemented locally but not validated end-to-end, and no validated CAPTCHA integration. Queue behavior has local mock tests but not a real Supabase end-to-end test. Do not enable the switch for public users yet. Existing cloud data and entitlement authority have not been tested in production. The additional migration 008 revokes PUBLIC and player-role grants as defense in depth and was locally tested with the original seven.

Final local verification for this continuation: lint and typecheck passed; 1,820 unit tests passed before the last defensive restore/hardening edits. Focused registration, journal, database and local-save tests passed 26/26 after those edits, except migration 008 must be re-run in the focused suite. Targeted browser opening tests passed 2/2 before the final restore/hardening edits; full browser regression and a cloud-backed Chapter 1 playthrough remain incomplete.

TRACE start, failure and completion receipts are now captured with local game saves and sent through the idempotent event queue; real-project behavior and failure/retry coverage remain to be verified.


TRACE start, failure and completion are now recorded as IDs in the local save at actual V11 recovery actions and queued for transmission. A generic, dismissible cloud-sync warning is shown if a staged request fails. A 30-second periodic retry and online-event retry are present. These changes remain disabled by the local feature flag, and are not a substitute for end-to-end testing or a conflict-resolution interface. The queue requires the browser Web Locks API. Live auth, production RLS, restoration of existing local saves and the actual-project Chapter 1 playthrough remain unverified.

Latest checks: lint and typecheck passed; the full unit suite passed 1,822 tests before the final status/retry UI edits. Focused tests passed 27/27 for the local database, telemetry, registration, journal and save behavior. The build passed before the final status/retry UI edit. Browser opening tests passed 2/2 before that edit. A separate local-only V11 playthrough was started; its result is recorded only if completed.


Telemetry timestamps currently represent server receipt time, which may be later than the action when offline. Existing-save migration, reliable chronology, limits for retained local telemetry, background delivery across archived playthroughs, and actual-project authorization/RLS validation remain open. Do not treat the resulting analytics as production-ready or as proof of story progression.

Final local checks for this continuation: lint, typecheck and build passed; build retains the large-bundle warning. The full unit suite passed 1,822/1,822 before the last ordering and warning UI edits; the final focused suite passed 33/33 afterwards. The V11 production-mode browser playthrough passed from New Game through Scene 50 with ten TRACE missions in 5.8 minutes, with cloud explicitly disabled; it cannot establish cloud synchronization or real-project RLS. It used a build from before the final retry/status and queue ordering edits. No full cloud-backed Chapter 1 playthrough has been performed.

Connectivity note: the unauthenticated RPC probe returned PGRST202/404. Because player RPC execution is restricted to the authenticated role, that probe alone cannot establish whether the migrations were applied; authenticated CLI migration history and a real player session are needed to distinguish missing migrations, grants and schema-cache visibility. The cloud switch remains off until those checks are complete.

## Live project verification

On the user-authorized project, Supabase CLI 3.5.0 returned `DbConfigLoginRoleNetworkError`; CLI 2.78.1 successfully dry-ran and applied migrations 001–008. Remote migration history matched the local list. Two subsequent data-only migrations marked the explicitly created remote smoke-test players and the live Chapter 1 test player as `is_test_player=true` to exclude them from future public analytics. No frontend deployment was made.

A real-project smoke test passed: anonymous authentication, stable player ID, idempotent start and save, name update, owner save read, denial of another player's read and write, denial of direct player-table access, and scene event submission. This does not prove the absence of every vulnerability. The public player RPCs remain callable by anonymous authenticated users, so abuse controls, CAPTCHA, storage quotas and authoritative access rules still need review before a public launch. Automatic cloud-to-local restore and conflict resolution are not complete. The committed example remains off; the ignored local development configuration is enabled.

## Verified live continuation

Migrations 001–008 were applied to the user-designated Supabase project after local checks, followed by data-only migrations marking all generated verification players as test players. The local and remote migration lists matched through 015. A live smoke test passed anonymous registration, stable player identity across two new playthroughs, normal token refresh, name update, revision conflict protection, owner read, cross-player read/write denial, unauthenticated denial and direct-table denial. The real Chapter 1 playthrough reached completion, its save was read from Supabase, chapter/TRACE event receipts were acknowledged, and refresh/Continue retained local progress.

The browser playthrough advances its clock artificially; its signup response was adjusted in the test harness to keep the client expiry hint beyond simulated story time. The signed token was still validated by the actual server; a separate real-time refresh test passed. This does not prove behavior under real token rate limiting: an earlier accelerated run hit HTTP 429 and lost its local session, so account recovery and rate-limit handling remain limitations.

The cloud flag is now enabled in ignored `.env.local` for local development only; `.env.example` remains disabled. Standard Vitest and Playwright runs are explicitly prevented from contacting the real project, while `V12_LIVE_TEST=1` opts in to the live test. No frontend deployment occurred. Existing compatible saves acquire a cloud registration when the player presses Continue; restored or replayed cloud-tagged archives remain local to avoid overwriting a newer cloud revision. Offline archived playthroughs are retried on later entry or reconnection. When local journal state is lost, an exactly matching cloud snapshot can be safely reattached; differing snapshots require review and are not overwritten. There is still no UI to resolve that conflict or recover an anonymous account after browser data loss. Anti-abuse CAPTCHA, storage quotas, server-authoritative chapter access, and production readiness remain open.

The final real-project existing-save test confirmed that Continue attaches an anonymous player and uploads the existing V11 snapshot without changing its prior local progress. Real-project RLS checks passed for two distinct authenticated players and unauthenticated requests. A simulated HTTP 429 on token refresh was treated as retryable and the anonymous session remained stored; normal real-token refresh also passed. These tests do not establish production readiness.


TRACE telemetry now uses the additive `v12_log_trace` RPC (migration 020), which stores the level and rejects replaying an event ID with a different level. It preserves the previous progress RPC for compatibility. The new function passed local PostgreSQL tests and real-project retry/mismatched-level tests; the associated synthetic players were marked as test data by migration 021. Earlier test events without level metadata were left intact rather than inferred.

Migration 022 updates the playthrough's telemetry percentage from a level-backed TRACE completion, and migration 024 prevents late scene-start events from moving the reported current scene backwards. Both passed local PostgreSQL tests and were applied to the authorized project; real-project smoke tests verified 10% for level 1 and monotonic scene ordering. Migrations 023 and 025 classify those verification players as test data. These fields are client-originated analytics, not proof used to grant access or rewards.

## Regression follow-up

The isolated full browser run finished with 260 passed, 4 skipped and 2 failed. The two failing compatibility tests were rerun with one worker and failed again: `lucas-conversation-v3.spec.ts` timed out waiting for `OPEN LUCAS CONVERSATION`, and `phone-interaction.spec.ts` could not find the expected incoming notification. Two other tests in that focused run passed. The causes remain unresolved; do not classify these as resource contention or claim a clean full regression. The latest focused backend/migration suite passed 20/20, including refresh-rate-limit handling.

## V12.1 regression follow-up

The Lucas and notification failures were stale expectations after commit `c291dcfb` (Improve conversation notifications and Lucas entry). Lucas now starts the eligible private conversation upon opening its thread, so the old extra `OPEN LUCAS CONVERSATION` button no longer exists. The notification component suppresses a banner for the thread already open; the message is delivered in that thread. The browser tests now verify those behaviors, including the delivered `Thanks.` message and absence of a duplicate banner. Lucas passed in isolation; the notification file passed 3/3. No dialogue or gameplay code was changed for these failures.

Lint and typecheck passed; unit suite passed 1,837/1,837. The production build passed with large bundle and ineffective dynamic import warnings. Full browser regression is running in an isolated copy; its final result is not yet known. The prior full run had 260 passed, 4 skipped and these 2 failures. Skips are explicitly live-only Supabase tests, previously run separately on the test project. Cloud-to-local conflict resolution and account recovery remain incomplete. No checkpoint was created.

The subsequent full browser rerun was interrupted before completion and has no final result. The two formerly failing areas were independently retested as described above; this is not a substitute for a completed full regression.
