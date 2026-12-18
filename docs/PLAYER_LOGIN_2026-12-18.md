# TheArchive player sign-in investigation

See the [staging rehearsal and recovery plan](SUPABASE_STAGING_REHEARSAL.md) for the subsequent read-only audit, legacy ID preservation and revised Storage prerequisites. The pending delivery SQL now requires private buckets provisioned separately.

On 18 December 2026, the preview at `http://127.0.0.1:4174/` used the same Supabase project as the linked checkout. Its compiled URL and browser key matched the local settings. Supabase reported the Google provider enabled. Hosted checks were read-only.

## The observed sign-in

Supabase edge logs for the preview showed the following sequence. Times are Malaysia time (UTC+8). No request bodies, identity values, headers or query strings are included.

| Time | Request | Result |
| --- | --- | --- |
| 08:50:28 | GET /auth/v1/authorize | 302 |
| 08:50:35 | GET /auth/v1/callback | 302 |
| 08:50:36 | POST /auth/v1/token | 200 |
| 08:50:37 | GET /auth/v1/user | 200, authenticated |
| 08:50:37 | POST /rest/v1/rpc/v15_profile | 404, authenticated, PGRST202 |

The last two requests shared the same session and repeated on refresh. A read-only database check confirmed a recent Google Auth session without a matching player. The [account component](../src/Account.tsx) reads the session, validates the Google user and asks Supabase for the profile. The old catch block reported a connection problem for any failure. The local change distinguishes a missing profile RPC and keeps access closed. Retry reloads the page and checks the persisted session again.

## Database and content prerequisites

The linked database recorded 35 migrations through `202612090004`. Direct catalog checks found `public.players`, but no `support_id` column, V13 completion table, V14 or V15 profile function, story catalog or V15 delivery function. All six later repository migrations were absent.

| Missing migration | Role |
| --- | --- |
| [202612120001](../supabase/migrations/202612120001_v13_episode_catalog.sql) | Episode catalog and pricing columns |
| [202612120002](../supabase/migrations/202612120002_v13_paid_delivery_access.sql) | Verified episode completions referenced by V15 and paid delivery checks |
| [202612160001](../supabase/migrations/202612160001_v14_accounts.sql) | Support IDs and `v14_profile`, which creates or updates the player and saves the display name |
| [202612160002](../supabase/migrations/202612160002_v15_story_platform.sql) | `v15_profile` calls `v14_profile` and adds the story catalog |
| [202612170001](../supabase/migrations/202612170001_v15_delivery_boundary.sql) | Protected delivery and private paid buckets |
| [202612170002](../supabase/migrations/202612170002_v151_release.sql) | Private first episode and runtime access checks |

The last two migrations concern story delivery. Login calls Supabase directly. The static preview returns 404 for POST `/api/protected-content`, requested by the [runtime loader](../src/platform/runtime.ts) on opening an investigation. The private first episode bucket was also absent. Testing gameplay needs a server running the [delivery handler](../api/protected-content.mjs), its server-only configuration, reviewed manifests and private content.

## Retesting with Google

1. With approval, use a backed-up staging environment and follow the [release rehearsal](V15_1_RELEASE_READINESS.md#hosted-runbook-after-explicit-approval). Compare migration history, review only the missing versions in order and verify the profile functions and authenticated grants. Do not replay historical tester migrations.
2. In Supabase Auth URL Configuration, explicitly allow `http://127.0.0.1:4174/`. The app requested that exact URL. At inspection the dashboard showed no redirect entries and Site URL `http://localhost:3000`. The captured attempt did return to the preview. Keep the Google web client callback pointed at the Supabase provider callback for the selected project.
3. Use a player build configured for that project. Start a fresh browser session at the exact preview origin and choose Continue with Google. Use the approved Google test account. Verify 200 responses for the token exchange, user lookup and profile request. A new player should see the name form. Save a name, verify Home opens, then reload and check that the player ID is unchanged. This test creates or updates player data.
4. Test Begin Investigation separately on an API-enabled preview. Check the delivery response and Episode 1 loading without recording signed URLs or request headers.

The local Chrome regression in [v14-google.spec.ts](../tests/e2e/v14-google.spec.ts) simulates the callback, missing function and recovery. The [two-browser test](../tests/e2e/v15-local-sync.spec.ts) runs profile and save queries against disposable PostgreSQL. Neither establishes a successful hosted profile creation.

## Vercel production

The production alias `the-archive-swart.vercel.app` served `index-BQXYHK2d.js` from Git revision `37c2866e`. The deployment log recorded `npm run build` and `dist/index.html`. That [entry](../src/main.tsx) loads GameEntry and the Greyhaven menu. The [public player entry](../src/main.public.tsx) loads Account. The local Vercel configuration selecting the audited player output was untracked at inspection and absent from the deployed revision.
