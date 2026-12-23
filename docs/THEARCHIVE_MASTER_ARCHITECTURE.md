# TheArchive V16 · Architecture decision record

## V16 local implementation · 23 December 2026

The local implementation reuses Supabase, the Google PKCE session, v15_profile, V12 Greyhaven saves, private delivery and existing PlayerManagement. V16 adds a database role check, operator console, registered adapters, additional-story receipts, payment ledger and readiness RPC. Enable VITE_PLATFORM_V16 only with the rehearsed schema and separately mounted admin shell. Never promote the standalone QA build. Legacy routes and anonymous ownership remain intact.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


**Phase A and B only | 23 December 2026 | NO-GO for production.** The target is one Supabase Auth tenant, PostgreSQL database and Storage service per environment. Production stays on thearchive-greyhaven. Separate staging and disposable QA remain mandatory. No Firebase, per-story accounts, separate production databases or parallel save services. This package is a design review. No V16 code, SQL, infrastructure or publishing is authorized here.

## Evidence and scope

Reviewed working tree based on df0b1772, including uncommitted V15.1 QA work. Code and migration presence show capability, not deployment. The [readiness record](V151_BACKUP_READINESS_20261221.md) provides privileged catalog and restore evidence. Production was observed at 35 versions through 202612090004. The separate staging history included six further versions. PostgreSQL 17.12 catalog samples showed 15 vs 19 application tables, 90 vs 119 columns and 13 vs 35 public routines. Rehearsal applied those six to an isolated clone. Do not assume production has v15_profile or the story catalog. Recheck drift before any release. No new live sign-in or data mutation was needed for this audit.

## Boundary and ownership

~~~mermaid
flowchart LR
 Visitor --> Home[ArchiveHome]
 Home --> Auth[Supabase Auth]
 Auth --> Gate[Verified session and role gate]
 Gate --> Library[Home / My Cases / Profile]
 Gate --> Admin[Separate MFA operator portal]
 Library --> Registry[Story registry and compatibility check]
 Registry --> G[Greyhaven adapter]
 Registry --> F[Future adapter]
 G --> Engine[Shared engine interfaces]
 F --> Engine
 Engine --> Sync[Journal and save coordinator]
 Sync --> DB[(Postgres with RLS and narrow RPCs)]
 Admin --> Ops[Scoped administrative commands]
 Ops --> DB
 Registry --> Delivery[Protected delivery API]
 Delivery --> DB
 Delivery --> Storage[Private Storage]
~~~

The diagram describes the target. Today player and admin login are separate flows on the same Auth service. The public shell is built with Vite, the private runtime is loaded on demand and server handlers broker protected objects. The platform owns identity, catalog, permissions, payments, receipts, sync, analytics privacy and release selection. A story owns narrative, media mapping, game rules and checkpoint validation. An adapter receives an immutable story/version and a scoped capability to read and submit snapshots. It must never accept raw service credentials, set the active user or decide ownership. Only reviewed first-party code may run in the authenticated origin. A content digest proves bytes, not code safety.

## Existing-to-target decisions

| Component and source | Classification | Decision |
|---|---|---|
| Supabase Auth and auth.users | KEEP | One UUID across all stories |
| src/Account.tsx and src/admin/AdminApp.tsx | CONSOLIDATE | Shared verification and expiry policy, distinct operator session with MFA |
| players, v14_profile, v15_profile | KEEP | One profile, extend a minimal projection only where needed |
| Legacy anonymous onboarding | DEPRECATE AFTER VERIFIED MIGRATION | Preserve recovery and original UUID until accepted |
| admin_users, admin_audit_logs, server/adminOverview.mjs | IMPROVE | Explicit owner authority and scoped permissions |
| src/platform/ArchiveHome.tsx and Library.tsx | IMPROVE | Keep THEARCHIVE — Every Story Hides a Truth. Render data-driven cards and per-story progress |
| src/platform/stories.ts plus story_catalog | CONSOLIDATE | Database publication authority and versioned package metadata |
| chapter_releases, story episode counts | IMPROVE | Generalize only missing per-story identifiers and prices |
| src/platform/runtime.ts, episodeRuntime.tsx, episode.ts | IMPROVE | Add adapter interface, retain Greyhaven behavior |
| src/game and src/content | KEEP | Preserve all 50 scenes, IDs, 20% Chapter 1 cap and historical paths |
| Versioned adapter and manifest registry | NEW | See integration guide. Reuse digest format and validators |
| src/backend/accountScope.ts and src/game/save.ts | IMPROVE | Immutable story/run context, keep legacy key mapping |
| game_saves, story_saves, save_write_receipts | CONSOLIDATE | Unified contract over existing stores first |
| player_entitlements and story_grants | CONSOLIDATE | One authorization decision, retain legacy grants |
| Product, order, payment and allocation ledger | NEW | Missing durable commerce records |
| api/protected-content.mjs and server/protectedDelivery.mjs | IMPROVE | Generalize signed delivery through verified manifests |
| Early pilot delivery branches | DEPRECATE AFTER VERIFIED MIGRATION | Retire only after client inventory, compatibility and rollback tests |
| chapter_progress, scene_progress, analytics_events | IMPROVE | Attribute to verified run and version, no entitlement authority |
| game_configuration | KEEP | Separate global controls from typed story overrides |
| Owner QA, release inventory and backup checks | KEEP | Private entry only, require explicit evidence for every new release |

## Navigation and scale

Public Home shows reviewed published and coming-soon metadata. Clicking Play preserves a validated story intent through sign-in. Authenticated Home resolves a continue card per owned run. My Cases joins active progress and purchases, including unstarted purchases. Profile always shows the same support ID. Coming soon cannot issue delivery tickets. Archived access requires an explicit purchaser-retention policy. Today Library filters My Cases by progress and supplies a single Greyhaven position. Testing visibility needs a trusted audience restriction.

Paginate catalog and operator results by stable keys. Fetch a summary per story without loading snapshots. Measure p95, payload bytes, queue age and signed-delivery failures by version without logging narrative or tokens. Split indexes and services only after measured pressure. Begin with modular code and transactional SQL in the same database.

## Decision index

[Priorities and acceptance](V16_ARCHITECTURE_GAP_ANALYSIS.md) · [Schema](DATABASE_SCHEMA_MAP.md) · [Auth](AUTHENTICATION_AND_ROLES.md) · [Save](CLOUD_SAVE_ARCHITECTURE.md) · [Commerce](PAYMENT_AND_ENTITLEMENT_GUIDE.md) · [Operations](ADMIN_MANAGEMENT_GUIDE.md) · [Story onboarding](NEW_STORY_INTEGRATION_GUIDE.md) · [Environment setup](SUPABASE_SETUP_GUIDE.md) · [Release and recovery](DEPLOYMENT_AND_RECOVERY_RUNBOOK.md)
