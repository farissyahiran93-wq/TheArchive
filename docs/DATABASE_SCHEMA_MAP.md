# V16 · Canonical database map

## V16 local implementation · 23 December 2026

After 202612170002, apply 202612230001_v16_platform.sql once in isolation. The migration adds admin_users.platform_owner, story_catalog.slug/manifest/accepting_orders and story_saves.run_id. Existing primary keys stay intact.

| Relation | Key and boundary |
|---|---|
| story_write_receipts | Player, story, request UUID. Stores SHA-256, run UUID and resulting revision. |
| story_products | Story and episode. Zero is a full paid bundle. Minor units, currency and enabled flag. |
| story_payments | UUID, player, product FK, frozen episode coverage and price, unique normalized reference and state. |
| payment_history | Payment and state, actor, reason, time. Terminal decisions cannot be replayed as another transition. |

All four new tables have RLS with direct client access revoked. Authenticated RPCs use a fixed search path and caller checks. Server-only v16_ready checks schema, RPCs, grants, Storage and publication. v16_prior_change, v16_prior_entitled and v16_legacy_runtime are internal implementations. The old bare additional-story write is inaccessible to authenticated clients. No new profile, identity, Greyhaven save or grants table.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


**Observed** means present at the 35-version production baseline. **Pending** means defined by the six rehearsed SQL files. **Proposed** means a logical requirement only. The diagram shows selected relationships, including logical references. The matrix identifies the actual constraints. No DDL is part of this document.

~~~mermaid
erDiagram
 AUTH_USERS ||--o| PLAYERS : identifies
 AUTH_USERS ||--o{ ADMIN_USERS : authorizes
 PLAYERS ||--o{ PLAYTHROUGHS : owns
 PLAYTHROUGHS ||--o| GAME_SAVES : persists
 PLAYTHROUGHS ||--o{ SAVE_WRITE_RECEIPTS : deduplicates
 PLAYTHROUGHS ||--o{ CHAPTER_PROGRESS : tracks
 PLAYTHROUGHS ||--o{ SCENE_PROGRESS : tracks
 PLAYERS ||--o{ PLAYER_ENTITLEMENTS : receives
 STORY_CATALOG ||--o{ PLAYTHROUGHS : scopes
 STORY_CATALOG ||--o{ STORY_SAVES : scopes
 PLAYERS ||--o{ STORY_SAVES : owns
 PLAYERS ||--o{ STORY_GRANTS : receives
 STORY_CATALOG ||--o{ STORY_GRANTS : scopes
 PLAYERS ||--o{ V13_VERIFIED_EPISODE_COMPLETIONS : verifies
~~~

## Physical mapping

| Logical entity | Existing representation and key | Gap or boundary |
|---|---|---|
| Identity | Observed auth.users.id and auth.identities | Auth owns sessions and refresh tokens. Never duplicate in public |
| Profile | Observed players.id UUID PK, unique auth_user_id FK and identity public_player_id | Pending unique non-null support_id. Retain both ID formats. No editable identity fields |
| Sessions | Observed player_sessions and player_interest | Not substitutes for Auth or purchases |
| Roles and audit | Observed admin_users, admin_audit_logs | Map active membership, separate owner role decision. Do not expose raw logs |
| Story | Pending story_catalog.id text PK, status check, version, counts, sort_order | Slug, genre, cover and availability currently in TypeScript. Enforce one unique slug at authoring or DB layer |
| Episodes | Observed chapter_releases keyed by chapter_id, pending price_minor and price_currency | Greyhaven-specific. New composite story/episode identity required before second paid title |
| Versions | story_catalog.version and separate build manifests | No immutable multi-version release history verified. Proposed release keyed by story/version with manifest digest and adapter range |
| Runs | Observed playthroughs.id PK, player_id FK and unique (id,player_id) | Pending story_id defaults to Greyhaven and CHECK pins it there. No generic slots |
| Save | Observed game_saves unique playthrough_id with owner-bound foreign key. Pending story_saves PK (player_id,story_id) | Separate story table excludes Greyhaven and lacks run/slot key |
| Receipts | Observed save_write_receipts and name_update_receipts | Name receipts do not acknowledge saves. Add request replay to generic saves |
| Progress | Observed chapter_progress and scene_progress keyed by playthrough plus chapter/scene, analytics_events unique event_id | Scope reports through immutable run, do not infer trusted completion |
| Trusted completion | Pending v13_verified_episode_completions keyed by player and episode | Greyhaven-only CHECK. Require future per-story verification |
| Entitlements | Observed player_entitlements, pending Greyhaven-only story_id. Pending story_grants PK (player_id,story_id,episode) | Neither is an order ledger. Add grant source attribution before bundles |
| Products, orders, payments | No dedicated records found in audited public schema | Proposed immutable product version, order line, payment decision and allocation. See commerce guide |
| Settings and files | Observed game_configuration, storage.buckets and storage.objects | Object metadata is not file content. Provider configuration remains external |

## Constraints and security review

The baseline migration 202612080001_v12_player_foundation.sql indexes session owner, playthrough owner and player/event time. Primary and unique constraints also provide indexes. Evaluate EXPLAIN on representative disposable data for owner/story/recent run, active grant and pending payment queues before adding indexes. Avoid redundant PK prefixes. Proposed composite FK must reject a save whose player, story and run disagree. A partial unique active-slot rule must allow historical runs to remain immutable. Use unique provider reference and request keys with canonical payload hashes.

Pending SQL explicitly enables RLS and revokes normal direct access on catalog, story grants, saves and completion ledger. The baseline catalog sample reported zero public/storage policies and staging two restrictive storage policies. Zero policies alone does not establish safety. Verify table ACL, relrowsecurity, role inheritance, owners, default grants and effective RPC access together. Check SECURITY DEFINER functions for empty search_path, qualified relations, narrow return fields, validated caller and explicit EXECUTE revocation including PUBLIC. Never assume definer execution is filtered by ordinary RLS.

## Future migration boundaries

Do not merely drop the three Greyhaven CHECK constraints in 202612160002. Legacy functions lacking story arguments must first receive explicit Greyhaven predicates or compatibility wrappers. Prove parity for original readers, writers, audit and admin search. Add missing keys and constraints in forward migrations only after inventory of duplicate rows and null ownership. Backfill deterministically from authoritative links, compare counts and hashes, validate constraints, then switch one read/write path per cohort. Keep old IDs and receipts. Do not recreate the database or recast old grants as payments.
