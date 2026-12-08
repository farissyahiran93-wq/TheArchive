# V12.1 database setup

No Supabase project or credentials were configured or verified in this task. `.env.example` contains empty placeholders only and no application code currently consumes them. Never put a service-role key in VITE_ variables. Enable anonymous authentication only after implementing abuse controls and the client session lifecycle.

Draft migrations live in `supabase/migrations`. They require a Supabase PostgreSQL instance with auth.users, auth.uid(), and the anon/authenticated roles. Use a disposable isolated environment first; verify migration application, ownership isolation, retries, concurrent starts and policy behavior before any deployment. The local database harness described below does not validate Supabase deployment; production deployment and rollback against real player data remain unverified. Do not treat these drafts as production-ready.

## Local migration checks

`npx vitest run src/game/v12Database.test.ts --configLoader native --pool threads` runs the migrations in an ephemeral PGlite PostgreSQL instance with minimal local auth stubs. This tests SQL behavior but does not replace tests against a disposable Supabase project with anonymous Auth enabled, real JWTs and configured RLS. The application is not configured or connected by this test. Use Node system certificate authorities when necessary for npm: `$env:NODE_OPTIONS='--use-system-ca'`.


## External configuration still needed

For a future disposable test project: create a Supabase project, enable anonymous sign-ins and appropriate abuse/rate limits, obtain only the project URL and publishable/anon key, and apply the reviewed migrations through the Supabase migration workflow. Never place a service-role or secret key in the frontend or commit it. The two entries in `.env.example` are not consumed yet; setting them alone does not enable registration or sync. Validate real JWT/RLS isolation, token expiry, offline retries and conflicts before considering production. Clearing browser storage or changing devices can lose the anonymous session; no account-linking recovery exists yet.

For existing experimental databases, audit whether `players.id` equals the Supabase Auth UUID before validating the new identity constraint. The draft `NOT VALID` constraint protects new writes but does not rewrite or automatically validate older rows. Do not rewrite real player identifiers without a separately reviewed migration and backup.

## Authorize the CLI without sharing secrets

Run these commands in a PowerShell terminal on the development machine. The CLI handles login in its own browser/terminal; enter any database password only into its prompt, never into chat.

```powershell
cd 'D:\Web app\TheArchive'
$env:NODE_OPTIONS='--use-system-ca'
npx --yes supabase@latest login
npx --yes supabase@latest link --project-ref pekrbzxfcxtcrdpvvxaw
npx --yes supabase@latest db push --dry-run
```

The last command is preview only and does not apply migrations. Share only the dry-run migration names and any error text after removing credentials. Do not run `db push` until the dry-run and security review have been checked. No production deployment is part of this work.
