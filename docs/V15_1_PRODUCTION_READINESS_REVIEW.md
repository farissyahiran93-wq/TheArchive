# TheArchive V15.1 production readiness review

## Latest staging decision after owner two-account testing

**Technical review can proceed. Production upgrade and commercial release remain on hold.** This section supersedes older account and save counts below. Checked the linked staging reference against project membership and pooler configuration. No production, deployment, payment, release status or ownership changes in this round.

### Owner-reported results

|Test|Result|Evidence boundary|
|---|---|---|
|A Google login, Player ID displayed, progress retained after refresh|PASS|Owner observed the same session. No separate session restore demonstrated.|
|B Google login, different Player ID, A progress not visible|PASS|Owner observed account separation. No errors reported on either account.|
|Cloud save and gameplay continuation in a second browser (Brave)|PASS|Owner screenshots show matching Player ID, Chapter 1 Scene 1 and last-saved time. Owner confirmed Continue Investigation resumed the existing conversation with Sophie. No second physical device tested.|

### Independent verification

The updated [aggregate staging query](../supabase/rehearsal/staging-acceptance.sql) returned two named Google players, zero invalid new IDs, one current Google save and one match on owner, run registration, revision presence and receipt digest. The synthetic save is excluded. Five private buckets contained 61 objects and the migration ledger contained 23 versions. These results establish server persistence. They do not establish that another browser restored the gameplay position.

**Cross-browser continuation passed in owner testing.** The owner confirmed gameplay continuity in Brave separately from the database checks. A manual restore prompt was not reported.

**Direct access tests passed for the exact [staging inventory](V15_1_PROTECTED_REVIEW.csv).** Every one of the 61 runtime, narrative, audio and media paths was requested via the public Storage route, the authenticated Storage route with anonymous credentials, and the authenticated route with a real signed-in disposable email account without entitlements. Each group returned 61 HTTP 400 responses. The local staging content API with correct Origin and no session returned 61 HTTP 401 responses. No successful download in 244 attempts. The temporary identity was signed out and deleted. The email login does not establish signed-in Google RPC denial. No signed-link expiry test or authorized playback in this round.

### Episode 1 → 2 acceptance sequence

1. **Blocked before completion.** Zero current Google saves contain TA-CH01-COMPLETE, and zero independently verified Episode 1 completions exist. Complete Episode 1 normally on A, confirm sync, review evidence independently and record it through v151_verify_completion using an MFA operator. Neither a save nor a payment can substitute for that review.
2. **Separate release blocker.** Live function definitions confirm v15_delivery requires publication, v14_verified_access requires verified completion and v12_set_chapter_release still refuses paid PUBLIC status. Greyhaven is testing and Episode 2 is COMING_SOON. Prepare a reviewed staging-only release path that preserves entitlement, verified progress, MFA, isolation and audit requirements before allowing the end-to-end test. Do not force status changes or treat an unpublished denial as proof of entitlement enforcement.
3. **Not run on A.** No active operator or grant. After prerequisites, use a dedicated staging MFA operator. Confirm A is denied before purchase even when otherwise eligible. Mark the payment reference simulated, grant only Episode 2 using v15_admin_change, refresh A and check B still denied. Require real package and media delivery, digest checks and a playable reply. Record the resulting save revision and digest.
4. Revoke Episode 2 and check fresh ticket denial, refusal of direct reads, expiry of previously issued links and unchanged save digest and revision. Reconcile audit history and restore the staging test configuration. Earlier six synthetic audit events and one retained synthetic save with zero active simulated grants are separate evidence, not an end-to-end paid playthrough.

### Owner and production decisions

Confirm creative acceptance of June's historical photo, Adrian's portrait, waterfront and facility exterior, ending photos, call and music balance, and final pacing. No missing object was inferred from an outstanding creative decision.

Use section 10 below as the production runbook once these gates close. Require separate approval before any production action. Recheck drift, admin ACLs and the release guard, freeze writes, verify a fresh isolated restore, provision only missing private buckets, run the six ordered migrations and clean postflight, verify all production object hashes, configure and audit an isolated player build, and verify A/B, MFA and paid access before traffic switch. Stop on mismatch, retain post-cut deltas and use the compatible rollback and reconciliation procedure below. Keep payment activation separate.

## Earlier staging acceptance update

**Decision — HOLD for production sign-off.** Evidence is available for a technical review, with real two-player acceptance still outstanding. The numbered sections below retain the pre-acceptance baseline, historical failures and production runbook. This update replaces their staging and regression status. Production was not queried for changes, provisioned or deployed. No live payment, commercial publication, account reset, owner save write or QA capture.

### Hosted evidence and changes

- Verified CLI membership, names, refs, both project-ref files and both pooler targets independently. Staging qtzltlqzayvcvnsgsdjw and production pekrbzxfcxtcrdpvvxaw were distinct. Only staging received test data. All 23 staging versions matched, including all six pending on the prior production baseline.
- SQL connection restored. CLI 2.122.1 failed initializing the login role with TransportError. A Node HTTPS probe separately failed certificate-chain validation. Supplying the Windows trusted public roots to the CLI process resolved both without disabling TLS. [Repeatable verifier](../scripts/verify-staging-acceptance.ps1) uses the isolated staging workdir, guards project membership and restores environment settings.
- **Raw pre-onboarding postflight — one finding.** Full [after.sql](../supabase/rehearsal/after.sql) ran before and after the synthetic checks. Both returned only “Historical ID changed or owner mismatch”. This script predates player creation and expects a legacy decimal ID for every row. Before fixtures there was one new-format ID, zero numeric matches and zero owner mismatches. The fresh staging foundation had no pre-migration players. The V14 assign_support_id trigger issues two five-character hexadecimal groups. [Independent companion SQL](../supabase/rehearsal/staging-acceptance.sql) found zero invalid IDs or owner links after testing. No ID rewritten. Verifier deliberately returns nonzero for the original finding. Do not use this exception to dismiss historical ID drift on production.
- No other findings in the original checks of function signatures, execute permissions, RLS, trigger, catalog, QA entry or restrictive Storage policies. Six selected overview columns readable by service_role and zero by player roles. Existing staging column grants already applied. No additional grant needed. Existing corrected relation path is via playthroughs. Earlier direct HTTP probes returned six 200s, with unrelated columns denied. Full operator dashboard on hosted Preview remains untested.
- **Real Google — partial.** Google login recorded for one user with a linked named player and valid ID. No observed second Google user, exact provider-return origin, first-run UI sequence, stable ID after sign-out, switching or real Google cloud restore. Final aggregate showed one named Google player and zero non-fixture Greyhaven game_saves. Greyhaven uses v12_write_save and v12_read_save, not the additional-title story_saves table.
- **Real staging Auth and RPCs, synthetic email fixtures.** Created two isolated test identities. Enrolled a dedicated operator with real Supabase TOTP, verified AAL2 and then assigned only ADMIN. Separate AAL1 session and ordinary user denied v14_search. Ordinary mutation denied. MFA operator found the synthetic player by public ID. No MFA secret, account credentials or session artifacts included here. This was automated factor verification, not owner enrollment.
- **Hosted save transport.** Started a test playthrough, wrote a marked synthetic snapshot at revision one, signed in again through an independent client, compared the returned payload, observed a stale write error and an empty read for the other identity. After revoke the original snapshot was unchanged. This tests two API sessions, not physical devices or an actual Google gameplay save. Local browser restore and switching are separate.
- **Simulated payment only.** Rejected an unverified grant, then used an explicitly simulated non-payment reference. v15_admin_change returned Episode 2, then all four paid episodes, then correctly reduced sets on individual revocations to empty. v15_history returned six rows. Companion query counted six simulated audit entries, zero active synthetic entitlements and one retained synthetic save. Operator membership disabled and both test logins banned after the run. Synthetic records and audit are retained for inspection. Zero active operators remain. A permanent operator was not created. A future owner operator uses a separate email/password sign-in and TOTP from AdminApp, not player Google credentials.
- **Delivery.** All 61 keys already existed. Five private buckets, exact 61-object recursive inventory, 61 full staging readbacks matched SHA-256, no uploads or overwrites. Current staging keys correspond to the [per-object CSV](V15_1_PROTECTED_REVIEW.csv). Direct public and anonymous Storage reads on five runtime paths returned 400, anonymous profile RPC 401. Local staging API rejected all five without an Origin (403) and with correct Origin but no game authentication (401).
- **Remaining delivery limit.** Email accounts cannot satisfy the Google-only v15_player requirement. Role grants alone do not publish a story or establish prior completion. The existing V12 release guard also blocks setting paid chapters public via its release RPC. No fabricated completion, published data or access bypass. Actual hosted Episode 1 delivery, signed-in Storage denial, unowned Episodes 2–5, authorized paid playback and denial after revoke/expiry still need named Google users and an approved isolated release fixture. No manifest files missing. Previously flagged creative items still require owner acceptance.

### Eleven regression dispositions

Current coverage uses two distinct builds. The originals below describe the old mixed-target execution. No old V11 ten-mission playthrough was claimed. The old frozen expectations remain in the repository for their historical client. **All 11 behaviors have passing current-route checks, not 11 unchanged historical test passes.** Running the old mixed harness against a standalone V13 build is still inappropriate and the whole historical suite has not been certified green.

|Original ID|Result on applicable target and evidence in dist-ssr/review151|
|---|---|
|1|V10 early opening automatically selects current Cipher. campaign.log passed all 50 scenes and reload from the synthetic V10 opening. Authentic later V12 import remains unverified.|
|2|Obsolete V11 default. campaign.log also passed fresh V13 through all 50 scenes and reload. Current New Game does not require ten missions.|
|4|Wrong pre-auth target. gates.log passed route flags, login gate, four locked dialogs and zero gameplay requests.|
|5|defer.log passed a real engine-generated V10 choice to defer. Existing unlock receipts keep that historical route, with first Scene 05 reply retained on reload and no installation event. Its legacy counter maps to two through masterContinuations, not a V11 mission receipt.|
|6|gates.log passed later-episode global IndexedDB preservation across login and locked account checks.|
|7|public-next.log passed a full free episode in the actual public shell with simulated Google and local SQL. Only Episode 1 requested, zero grants, no paid handoff.|
|8|gates.log passed compressed pending journal equality through reload, login and denied chapters.|
|9|gates.log passed excluded historical Scene 10 save equality and no automatic adoption.|
|10|gates.log passed archived Bulletin journal preservation without replay.|
|11|defer.log passed accepted historical V11 choice before recovery. Existing installation retained, zero recovery progress, Notes delivered once. migration.log also passed recovery-save reload, late Scene 09 migration, direct Cipher path and normal Sophie audio.|
|13|fallback.log passed forced network failure on all four actual Sophie clips plus subtitle progression, end receipt and reload. Separate migrated recovery playthrough passed. No application media edited.|

The account-shell tests exercise current owner scoping instead of looking for obsolete pre-login warning text. Historical checks are retained on their original path. Public candidate gates.log passed 14 checks with simulated auth, including local SQL sync, two viewport cases, protected resumes and both path tests. public-chapter.log initially found a text locator mismatch on re-entry. The exact accessible button role fixed it. The extracted local-sync helper passed its separate rerun. campaign.log passed 2/2, migration.log 4/4, defer.log 2/2, fallback.log 2/2. No shipped runtime, story, admin policy or game asset modified.

### Next decision

Final local checks (dist-ssr/review151/final-*.log) passed typecheck, lint, 155 suites with 1,957 tests and the actual public artifact audit. The handover check verified all five pinned checkpoints and found no exact decoded matches for 1,938 protected lines in three scripts. Git diff whitespace check passed with line-ending warnings only.

Keep private QA available. Staging is suitable for supervised acceptance, not a completed production gate. Use http://127.0.0.1:4184/ in separate normal and private browser sessions. With two dedicated Google test accounts complete naming, compare distinct IDs privately, sign out and sign back in, start a new disposable case and send a reply. Verify reload, then sign in as the same player in another fresh session, restore and compare scene, evidence and choices. Check the second account sees none of the first player's data. Do not reset an existing owner save. Report only outcomes. Resolve trusted completion and release fixture arrangements before testing paid delivery. No production promotion, payment approval or creative acceptance follows from this run.

---

## Earlier production baseline

## 1. Executive decision

**HOLD.** Keep production on its existing revision. No change to either hosted project, provider, Vercel, release state, payments or Git history was made. The source suite and local public artifact pass. A genuine staging Google sign-in and a player row exist. No active operator is configured on staging. All six production overview reads returned 403. Production lacks four private buckets and every proposed object path. No proof yet of a complete authenticated player journey.

This review supersedes earlier counts and retest status in the [prior review](V151_PRODUCTION_REVIEW.md). That document's migration, recovery and cutover details are incorporated as a companion runbook. Evidence labels distinguish historical observations from new checks. Local test logs are under dist-ssr/review151 and are not release assets.

## 2. Scope and target verification

Read AGENTS.md, [staging execution](V151_STAGING_RESULT.md), [staging checks](V151_STAGING_NEXT.md), [prior release gates](V15_1_RELEASE_READINESS.md) and [reset evidence](PLAYER_RESET_RESULT_2026-12-18.md). Main branch main tracking origin/main, HEAD 81b391c5be506eabe95eea1b492cdb52ba0c79e8. Preserved modified docs/V151_STAGING_RESULT.md and untracked docs/V151_PRODUCTION_FILES.csv, docs/V151_PRODUCTION_REVIEW.md and scripts/prepare-staging-preview.mjs. Initial sandbox status warned about unreadable old bodycam pip folders. No migration diff. Added this review, [asset evidence](V15_1_PROTECTED_REVIEW.csv) and a [test discovery fix](../vitest.config.ts).

Verified both references against CLI project membership, project-ref files and pooler hosts before read probes. Production pekrbzxfcxtcrdpvvxaw uses the root link. Staging qtzltlqzayvcvnsgsdjw uses dist-ssr/staging-readonly. Separate migration lists returned 35 and 23 shared versions respectively. Vercel project-scoped listing for the-archive contained both deployments. Domain www.thearchivegame.space resolved to production dpl_GAP1n4xjx7LQzvGR7hktx58UnPzS, Ready, 37c2866e. Preview dpl_2ibmrwspc1mF37iFFLUyNmceZ7LD is Ready, manual package with no Git SHA. Production 37c2866 uses GameEntry rather than the public Account entry. The prior real-browser observation of its local-save menu remains consistent with this revision.

## 3. Actual staging results

PASS means hosted evidence for the narrow check stated. LOCAL ONLY means offline or simulated. BLOCKED indicates missing proof. FAIL indicates an observed failure. Requests used aggregate counts or metadata, never a real player token.

| Area | Result and evidence | Still required |
|---|---|---|
|Google|PASS provider enabled, Auth admin listing counted one Google user with a sign-in timestamp. Owner reported Home on local staging client.|BLOCKED no verified Preview consent, cancel or callback return. A sign-in record does not identify its origin.|
|Creation and profile|PASS one player via HEAD selecting id and v15_profile in REST metadata. LOCAL ONLY two accounts and stable numbers in fresh.log.|BLOCKED no witnessed new profile RPC, linkage, name, GH number retention, logout, second login or account switch. Display name read denied as intended.|
|Save|LOCAL ONLY source tests. Staging playthrough count zero on the permitted overview query. Story save count inaccessible, so no inference of zero saves.|BLOCKED test a real reply, sync, refresh, concurrent revisions, B isolation, cross-story rejection and A restore in a separate clean browser. No device claim.|
|Owner QA|LOCAL ONLY check-v151-handover verified all five pinned checkpoint hashes. Fresh Playwright profiles only. Launcher and owner stores untouched.|Existing personal device save bytes were not inspected. Preserve local origin and test export before cutover.|
|Admin reads|PASS fresh service-role HEAD requests with narrow selects returned 200 on players, admin_users, playthroughs, chapter_progress via playthroughs and players, player_interest and player_entitlements. Display name and save body returned 403. Earlier anonymous lookup returned 401.|BLOCKED zero active operator rows. No MFA login, non-MFA refusal, ordinary signed-in denial, public ID lookup, payment confirmation, single or full unlock, history, sync, revoke or save retention test. Preview omits the admin route.|
|Episode gates|LOCAL ONLY named free access in the isolated SQL rehearsal. Earlier hosted catalog showed free 1 and 2–5 unavailable.|BLOCKED authenticated free delivery, direct signed-in denial before purchase, valid grant, prior completion, partial revoke, ticket expiry and actual media playback all require the S4–S5 fixture.|
|Storage|PASS current full listings, five private buckets, 61 byte digests matched. Five anonymous runtime requests returned 400. Earlier authenticated Vercel Preview access without a game session returned 401 for runtime.|Service-role readback is not player authorization. Public and anon probes do not prove authenticated RLS.|
|SQL|PASS history and RPC discovery. Earlier full after.sql returned zero findings before and after narrow grants. FAIL current linked query transport during login-role initialization. BLOCKED current complete SQL results, policy definitions, effective grants, triggers and snapshot comparison.|Run the full clean-baseline postflight on a matching restore and reconcile subsequent users separately. Do not remove legitimate data to satisfy pre-login invariants.|

Use [S1–S5](V151_STAGING_NEXT.md) with two disposable players and a separate MFA operator. No real purchase. Use independent completion evidence. Require a controlled published fixture separately approved for paid testing. Deny forged saves, wrong story and direct object reads. Verify post-revoke ticket refusal immediately and old ticket expiry after 60 seconds.

## 4. Historical regressions

Evidence in browser.log and browsers/*/error-context.md. Local Playwright project named production built a standalone game on loopback port 4294 with cloud registration disabled. It is not a hosted run. Numbers below refer to the original v15-regression.log. Every FAIL below reproduced on this target. Names abbreviated from tests/e2e/*.spec.ts. A failed locator does not prove save corruption. No historical assertion was modified.

|Original case and test|Current finding and classification|Release gate and action|
|---|---|---|
|1 chapter1-release-continuity:33 V10 mobile|FAIL Unknown Sender greeting count. Legacy seed mismatch suspected.|High. Replay real delivered V10 checkpoint and compare transcript and receipts.|
|2 same spec:33 V11 New Game|FAIL same locator. Outdated TRACE route expectation.|Split historical continuation and fresh conversation flow before compatibility sign-off.|
|4 public-chapter-boundary:21 locked menu|FAIL 15-second CHAPTERS & SCENES click timeout. Target mismatch.|High. Verify flags cannot bypass login, then authenticated library locks.|
|5 master-scene04:23 V10 deferred install|FAIL greeting before deferred interaction. Migration unresolved.|High. Pin actual pre-install save, verify no forged recovery or replay.|
|6 public-chapter-boundary:42 later progress|FAIL missing later-chapter warning. Global fixture and wrong target.|High. Compare preserved bytes and deny unowned runtime under account scope.|
|7 public-chapter1-playthrough:23 V11 free|FAIL same greeting. Obsolete V11 helper.|High. Play current named account through free end and deny Episode 2.|
|8 public-chapter-boundary:61 compressed journal|FAIL expected save warning absent. Pre-auth expectation outdated.|High. Preserve bytes and test account-bound pending journal isolation.|
|9 same spec:72 historical Scene 10|FAIL historical investigation warning absent. Wrong client.|High. Test historical record preservation and unsupported continuation.|
|10 same spec:91 archived Bulletin|FAIL save warning absent. Legacy startup assumption.|High. Check no implicit import, overwrite, replay or knowledge gain.|
|11 v11-campaign:7 recovery mission|FAIL same greeting. Obsolete new-game expectation.|Keep real recovery only on compatible historical fixtures.|
|13 public-v13-chapter1:5 free end|FAIL waiting for CONTINUE WITH SUBTITLES in v13-episode1-helper.ts:65. Forced fallback is an outdated assumption.|High. Test normal audio and playback failure separately, then verify paid denial.|


## 5. Backup, recovery and reset

Fresh isolated restore of the existing encrypted reset archive passed. Checked 11 encrypted file hashes against the local checksum list. Used a disposable copy of the documented reset-restore verifier, adding a count assertion on public.save_write_receipts before the existing ownership join. Memory-only PGlite matched 45 table fingerprints, two sequences and Google identity mapping. **833 receipts were restored.** The old success message counted 31 current saves joined by playthrough, revision and data hash to matching receipts. It did not count the entire receipt table. No hosted restore, provider sign-in, session replay or object recovery occurred. Preserve the original DPAPI recovery context and test an authorized independent recovery path. Never restore retired accounts into live production as a deployment shortcut.

Current production Auth list returned zero users. Database counts for players, game saves, entitlements and receipts returned 403. Empty Auth does not prove empty application tables. Capture fresh exact counts, owner joins, ID uniqueness, sequence high-water marks, orphan checks, test flags, progress, legacy story provenance and maximum save size in a privileged read-only preflight. A verified empty cut removes historical backfill work only for that cut. Never reset sequences or assign unrelated histories by assumption.

Follow [backup and restore gate](V151_PRODUCTION_REVIEW.md#backup-and-restore-gate). Agree recovery time and acceptable loss. Freeze writes and signups, timestamp the cut and collect [snapshot.sql](../supabase/rehearsal/snapshot.sql). Require provider-supported database recovery plus independent logical exports of roles, grants, schema, triggers, functions, RLS, sequences, migration ledger, profiles, saves, progress, receipts, entitlements and audits. Check plan availability and managed Auth inclusion explicitly. Default application schema exports cannot establish provider identity recovery. Preserve UUID mappings and MFA coverage securely. Record protected configuration references for mail, Auth, Google, Vercel and DNS separately. No session portability assumption.

[Supabase database backups](https://supabase.com/docs/guides/platform/backups) include Storage metadata only. Enumerate and independently encrypt every object including legacy files, path, owner, MIME, size and SHA-256. Rehearse in an isolated compatible project with outbound messages and payments off. Validate identity joins, per-table fingerprints, revisions, sequence bounds, policies, grants, access denial and every downloaded byte. Compare before and after. Reconcile post-cut changes by owner, immutable request ID and revision including revocations and audit entries. Quarantine conflicts for review. Require signed recovery evidence before change.

## 6. Six pending production migrations

Current CLI migration list matched 35 versions through 202612090004 on production. Staging matched its 17 selected V12 structural prerequisites plus all six below. The 18 omitted historical versions are not a repair list. Never replay production tester seeds or reset history. Current local SQL files are unchanged against HEAD. Version presence is real staging evidence, not a byte-level remote SQL comparison. The local legacy and fresh rehearsals both passed. Earlier REST schema metadata showed 15 production tables without support_id, story_id and pricing additions versus 19 on staging. New metadata probes confirm v15_profile absent on production and present on staging. No full production drift clearance. Check active SQL definitions against the [six files](../supabase/migrations) on an isolated restore before approval.

All rows are **pending production and present on real staging**. Apply in this order only. Files 1 and 2 have no explicit outer transaction, so check runner atomicity and inspect partial objects before retry. Files 3–6 each use BEGIN and COMMIT. Earlier versions may remain committed after a later failure. No single rollback covers the chain.

|Version|Dependencies, writes, permissions and risk|Recovery constraint|
|---|---|---|
|202612120001 v13_episode_catalog|V12 chapter_releases. Nullable price pair and constraint, catalog execute to anon/authenticated. No bucket or payment activation.|Verify existing constraint and price state. Preserve metadata before reversing dependent RPCs.|
|202612120002 v13_paid_delivery_access|Players and release keys, previous verified episode required. Creates v13_verified_episode_completions with RLS, no client table rights, service select/insert/delete and paid access RPC. No bucket.|Preserve ledger and grants. Never regenerate verification from saves.|
|202612160001 v14_accounts|After 2. Players support_id unique backfill from public_player_id, non-null, assign_support_id trigger and v14_assign_id. Adds profile, chapters, MFA guard, change, search and metrics functions, revises paid access and execute rights. No bucket. Check duplicates and lock duration.|Keep old and issued ID mappings, do not reset counters. Restore compatible functions and profile state together.|
|202612160002 v15_story_platform|After 3. Seeds testing Greyhaven in story_catalog. Adds Greyhaven scope to playthroughs, player_entitlements and completions. Adds story_saves and story_grants with RLS. v15_player, profile, catalog, entitled, delivery, read/write save, admin change and history RPCs. Restricts old admin mutation. No bucket.|First prove all historical rows belong to Greyhaven. Preserve story revisions, grant history and writes before reverting.|
|202612170001 v15_delivery_boundary|After 4. Needs private chapter-02 through 05 and object RLS. Replaces v15_delivery, narrows v13 access execution, installs restrictive v15_private_episode_objects. Requires published story and chapter plus ownership and trusted completion.|Keep restrictive coverage during recovery. Never open direct access to repair delivery.|
|202612170002 v151_release|After 5. All five private buckets. v151_private_free_runtime, cumulative v151_runtime, MFA v151_verify_completion, v151_guard_story_write and v151_check_story_write trigger. Restricts RPC exposure and blocks revision downgrade.|Preserve completion evidence and locked progress. Do not disable the guard to admit old writes.|

**Separate blocker.** The same six narrow overview HEAD requests returned 403 on production and 200 on staging. Review [six column grants](../supabase/rehearsal/admin-overview-select.proposed.sql) against current effective ACLs and the actual [server joins](../server/adminOverview.mjs). They are outside migration history. Confirm service-only access, protected columns denied and no player mutation access. Require separate authorization. Do not infer that adding grants removes broad existing rights.

## 7. Protected inventory

[Per-object CSV](V15_1_PROTECTED_REVIEW.csv) includes stable IDs, episode, bucket, relative production path, purpose, bytes, both hashes, staging key, source manifest, RPC and current readback. Source packages under dist-ssr/v15-delivery were checked against [production inventory](V15_1_INVENTORY.json), both parsed manifests and [staging proposal](V151_STAGING_PROPOSAL.json). 61 unique target paths and digests, 73,177,432 bytes. All 61 downloaded staging digests match the staging plan. The 56 identical objects are 4 story payloads, 46 media and 6 call audio/music assets. The five project-specific executable runtime bundles differ. Never promote staging runtimes by copying buckets. No production private digest matched an approved public file hash. Shared approved assets stay in the public allowlist.

|Bucket|Expected|Staging private matches|Production current|
|---|---:|---:|---|
|chapter-01|6|6|Missing bucket|
|chapter-02|6|6|Private, five existing unrelated paths, zero expected matches|
|chapter-03|8|8|Missing bucket|
|chapter-04|7|7|Missing bucket|
|chapter-05|34|34|Missing bucket|

Recursive Storage listings found no extra staging keys. All 61 exact production paths absent. Preserve and separately classify five pre-existing keys before provisioning. No object written. Server validates session and story, checks v151_runtime for runtime/audio or v15_delivery for paid narrative/media, then signs only a manifest path for 60 seconds. Wrong story, unauthorized account, expired link, direct authenticated reads and actual rendering need hosted checks.

## 8. Vercel production configuration

[vercel.json](../vercel.json) selects Vite, no-store at root, output dist-ssr/public-soft-launch-candidate. Command below. Never publish ordinary dist, standalone, QA or dist-ssr/v15-delivery. Use the locked dependency graph, a Node version supporting native TS and isolated CI. Revalidate function packaging and both manifests after a clean build.

```
node scripts/prepare-vercel-player.mjs && node scripts/package-v15-private.mjs && node scripts/package-v151.mjs && npm run build:public
```

Project-scoped list returned zero env entries and zero hidden production entries. Verify inherited settings separately. Failed production deployment dpl_EQDCp3p2KGqUey48dS1amxtMwVUJ at 81b391c5 includes the reported public configuration error in build events. [Validator](../scripts/prepare-vercel-player.mjs) and [parser](../src/backend/config.ts) reject a missing pair, non-HTTPS project or disabled registration. A partial pair, malformed URL or key can throw earlier. URL must be a root origin without embedded credentials, path suffix, query or hash. Hosted keys require a publishable prefix or a JWT whose decoded role is anonymous. The preflight requires the exact lowercase Boolean-enabling string. Log proves the combined guard failed, not which individual historical input was absent. It precedes the server checks for aligned URL, nonempty public key, distinct secret, exact raw manifest hashes and approved pins, and Google enabled in a successful Auth settings response.

Use Vercel Production scope for the following production inputs. Provision isolated counterparts in staging only. No actual values recorded. B means build, R means runtime. Keep server material restricted to trusted preflight and server functions.

|Name|Phase and visibility|Purpose and separation|
|---|---|---|
|VITE_SUPABASE_URL|B public|Project origin, different per environment|
|VITE_SUPABASE_ANON_KEY|B public|Project publishable or anonymous key, different|
|VITE_CLOUD_REGISTRATION_ENABLED|B public|Registration opt-in, explicit per environment|
|SUPABASE_URL|B/R server configuration|Same project as browser, different across environments|
|SUPABASE_PUBLISHABLE_KEY|B/R server, public-class key|Auth and RPC, separate project keys|
|SUPABASE_SECRET_KEY|B/R server secret|Privileged signing and server reads only, distinct per project|
|V15_PAID_ASSET_MANIFEST|B/R server only|Paid map, pin independently per environment even if identical|
|V15_MANIFEST_SHA256|B/R server integrity|Paid approval digest, may match across environments|
|V151_RUNTIME_MANIFEST|B/R server only|Runtime/audio map, project-specific|
|V151_RUNTIME_SHA256|B/R server integrity|Project-specific approved runtime digest|
|VITE_OWNER_PREVIEW|B public flag|Disabled on player builds|
|VITE_PROTECTED_CHAPTER2_PILOT|B public flag|Disabled on player builds|
|V15_PRIVATE_PILOT|B/R server flag|Disabled outside dedicated private pilot|
|VERCEL, CI|B platform|Automatically supplied, permit only reviewed line-ending restoration in disposable CI|
|VERCEL_ENV|R platform|Deployment classification and pilot restriction|
|VITE_RUNTIME_EPISODE, VITE_FINAL_RELEASE|B generated|Packager definitions, no manual override|

The isolated staging package uses ARCHIVE_STAGING_PUBLIC and ARCHIVE_STAGING_SERVER at runtime with embedded server manifest pins. Never transfer these Preview overrides into production. Google client credentials belong only in the matching provider. No payment settings requested.

## 9. Test evidence

- typecheck.log and lint.log exited zero. Separate lint on vitest.config.ts succeeded. Standalone build succeeded inside Playwright. No full clean Vercel build or deployment.
- test.log showed duplicate discovery of 310 suites including the staging scratch copy, with 82 import failures there from omitted test-only documents and helpers. The Vitest wrapper merges the existing Vite config and excludes only the copied staging tree. No expectation changes. unit-fixed.log passed 155 files and 1,957 tests.
- audit-public.log and audit-fixed.log passed npm run audit:public against the existing reviewed candidate before and after the fix. check-v151-handover found no exact matches for 1,938 protected lines across three player scripts. Five checkpoint files matched. No direct protected payload, QA bypass or secret was flagged. This does not prove the absence of every indirect disclosure.
- vercel.log passed four preflight checks. legacy.log and fresh.log passed offline SQL migration and service permission rehearsals. public.log passed both direct path tests. browser.log recorded 12 failures and one pass on the standalone target, including all 11 above.
- sim.log passed seven public-candidate browser checks with simulated OAuth and local transports, including two viewport callbacks, four protected resumes and two isolated browser contexts restoring a PostgreSQL snapshot. LOCAL ONLY. No physical-device or real account continuation claim.

## 10. Future production sequence, subject to explicit approval

1. Close the real staging gates in section 3, reconcile the regression set and obtain creative sign-off. Confirm release scope, rollback owner, maintenance window, acceptable downtime and data loss. Preserve browser-local saves via tested export on the existing origin. Verify current revisions, links and schema again. Stop on drift or SQL transport failure.
2. Rehearse on the section 5 isolated restore, check owner joins, snapshot, grants, policy definitions, migration history and function bodies. At approved cutover pause writes, repeat the backup and verify the recovery point. Preserve earlier reset archives separately.
3. Check existing chapter-02 and use the supported Storage API to create only still-missing private buckets before migrations 5 and 6. Verify RLS and object deny rules. Apply one reviewed version at a time, recording checksums and history. Run [preflight](../supabase/v151_preflight.sql) only with its dependencies present. Run [postflight](../supabase/rehearsal/after.sql) and compare preserved data before creating users. Review the separately authorized service ACL fix. Stop at first unexplained finding.
4. Validate production-built bytes against the CSV. Upload absent keys only, record every created key, skip verified identical matches and stop on collisions. Verify full hashes, deny direct player reads, compare listings and test ticket expiration. Do not remove five older keys.
5. Only after approval configure Production inputs and run a clean build. Require the exact public audit, two direct URL checks, route and manifest verification before traffic switch. Hold commercial publication and payments separately.
6. Verify Google consent and cancellation, player linkage, name, ID, relogin, A/B save conflict and restore, admin MFA and history, free play, locked access and approved non-commercial test grant/revoke. Check monitoring and audit events before reopening.
7. On failure freeze writes and promotion. Roll back an active transaction only, preserve already committed versions and capture deltas. Prefer tested forward repair or coordinated database, Auth and object recovery. Quarantine new upload keys using the ledger and deny access. Never delete existing mismatched objects. Restore the last compatible app and configuration after schema review. Reconcile writes, recheck digests, IDs, session isolation and RLS before reopening with owner approval.

## 11. Blockers and owner decisions

No production authorization requested. Next decision is whether to schedule isolated hosted acceptance with two disposable Google accounts, an MFA operator, a separately approved admin target and a controlled paid-access fixture without live charges. Require approval before account, entitlement or publication changes. Do not send credentials in chat. Resolve SQL transport and review exact production counts and policies, service ACLs, historical fixture fidelity, old local-save continuity, clean hosted build and fresh full recovery rehearsal. Release of paid episodes requires separate commercial and completion-review decisions. Reconfirm creative acceptance of June, Adrian, waterfront, facility, ending photos and music from the earlier register. Inventory presence does not settle owner approval.

## 12. Readiness

|Scope|Decision|
|---|---|
|Private owner QA|Continue isolated testing. Five checkpoint hashes verified. Keep private build off public hosting.|
|Hosted staging|Ready for controlled acceptance only. Operator, real profile and player lifecycle, full SQL refresh and entitlement tests outstanding.|
|Production upgrade|HOLD. Six pending versions, six denied reads, missing storage, environment configuration, restore, continuity and end-to-end evidence.|
|Commercial public release|HOLD. Also needs explicit creative and commercial approval, trusted completion and manual payment controls, revocation and audit evidence.|

Additional control: public-chapter-boundary:6 on the standalone target served the original Noah image. Do not publish that build. Both direct-file tests at lines 6 and 33 passed against the actual public candidate on loopback port 4314 (public.log). Earlier wider run had 264 passes, 25 failures and 15 skips. Full suite not repeated. Layout and skipped cases remain outside this focused run.

