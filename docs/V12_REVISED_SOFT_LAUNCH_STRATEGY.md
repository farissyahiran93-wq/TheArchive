# V12 revised soft launch strategy — work in progress

Status: **NOT READY FOR PUBLIC RELEASE**. The public candidate still contains later-chapter narrative and media. The new commands establish a fail-closed release check, not a completed Chapter 1-only architecture. No deployment is authorized by this work.

## Build targets

- `npm run build:private` builds the existing full game to `dist-ssr/private-full-game`. It is for local or authenticated private use only. It retains the existing game and experimental Scene 11 implementation; this build has not been authorized for public hosting.
- `npm run build:public` builds a **candidate** at `dist-ssr/public-soft-launch-candidate` and then audits it. At present it exits nonzero. The candidate contains sensitive later content and must not be deployed or shared publicly, even though it is under an ignored directory.
- `npm run audit:public` repeats the artifact check. `npm run test:public-audit` tests its failure cases.

Both targets currently use the same application entry point and dependency graph. There is no actual source or media exclusion yet. Chapter 2–5 material remains in the repository and the generated candidate. The build auditor checks selected narrative markers, later-chapter named files, protected package references, source maps and symlinks. Those checks are incomplete by design. It always fails until a complete, reviewed Chapter 2–5 inventory and dependency graph exists and the release gate is deliberately revised to validate that inventory. Marker absence alone is not security proof.

## Results of current audit

The generated candidate contains selected narrative markers for Chapters 2–5, Chapter 2 audio and chat images, and Chapter 3 audio. The existing Chapter 2 inventory is explicitly incomplete and does not cover all protected content, shared media or inline narrative. The build copies `public` media wholesale. Static imports across the narrative engine and UI bring later content into the application bundle. Some assets may be shared and must be checked against Chapter 1 before exclusion. No claim is made that the listed findings are exhaustive.

## Outstanding implementation and verification

- Separate public narrative, UI, state transitions and media from later chapters at build time, while preserving compatibility, legitimate saves and all private build behavior. Review all inline and historical content as well as chapter-named files. Verify restrictions against modified state and direct URLs.
- Add the requested Chapter 1 completion experience, idempotent per-player interest collection, feedback, truthful chapter selection and admin release status. Do not collect payment for unreleased content.
- Preserve and verify anonymous identity, new playthrough registration, Sophie naming, cloud save conflicts, resume, chapter and TRACE analytics using the actual development Supabase project. Current work made no database changes and did not rerun live integration tests.
- Run the complete production-like Chapter 1 browser playthrough, interest, completion, coming-soon and private full-game regression tests once those features exist. Previously deployed builds and caches have not been audited in this work; already downloaded copies cannot be recalled.
- Keep public-player and tester analytics separate. The present private build command does not itself enforce analytics separation or access control.

## Checkpoint

The pre-existing uncommitted pilot work remains in the working tree, including the protected endpoint, private storage migrations and Scene 11 loader. No commit, push, production deployment, asset deletion or Supabase migration was performed for this strategy change. The Git working tree remains dirty. See the current `git status --short` for the exact files.

## Checks run for this checkpoint

- `npm run lint` and `npm run typecheck`: passed.
- `npm test`: 128 files and 1,849 tests passed after separating the Node audit tests from Vitest discovery. An earlier run had those same 1,849 tests pass but failed on the Node test file being discovered as an empty Vitest suite; that discovery issue was fixed.
- `npm run test:public-audit`: 2 tests passed.
- `npm run build:private`: passed.
- `npm run build:public`: failed its release audit as intended, after producing an unsafe candidate. It identified five narrative markers and later-chapter media; it also fails because the inventory is incomplete.
- No full browser, live cloud, interest, admin or existing-deployment audit was run in this checkpoint.

## V12 secure soft launch continuation — 9 December 2026

Status: **NOT RELEASE READY**. A build mode is used only to select the completion UI; it is not a security boundary. Both targets still share the narrative import graph, and the public audit remains fail-closed. Do not deploy the candidate.

Changes prepared:

- `202612090003_player_interest.sql` creates an RLS-protected, direct-access-denied interest table and an authenticated security-definer RPC. The server requires explicit consent, validates two interest types, identifies the active player through `auth.uid()` and uses a per-player/type primary key for idempotency. The registration does not collect an email address or accept payment. Client code checks the saved registration against the current profile before the RPC. Consent is not a completion or purchase prerequisite.
- `SoftLaunchComplete` provides voluntary consent, interest buttons and asynchronous success/error states after the existing Scene 10 completion. Returning home remains available, preserving the player's messages and evidence. It is selected only in `public-soft-launch` mode; private mode retains the established ending. This UI is not a replacement for build-time content separation. No feedback destination or main-menu return control has yet been added.
- `202612090004_soft_launch_release_guard.sql` prevents an admin from setting Chapters 2–5 to `PUBLIC`; `PRIVATE_ACCESS` remains possible with existing MFA/admin checks. It does not automatically change any existing release status and must be reviewed along with deployed-state reconciliation. It deliberately requires a later reviewed migration before public release of those chapters.
- Neither migration has been applied. Interest submission will fail safely until migration 003 is applied in an appropriately authorized environment. The current UI is not a deployable release.
- The audit rejects compressed files by extension pending inspection and source maps case-insensitively. This is not a complete archive scanner, content inventory, or proof of safety; its unconditional inventory failure remains in place.

Local targeted tests cover consent, failed submission, successful submission, duplicate suppression, SQL caller isolation, direct read denial, inactive players and admin publication denial. Real Supabase interest registration and deployed dashboard authorization have not been tested. There is no complete Admin Dashboard in the inspected source; aggregate reporting, engagement, registration timestamps and deployed-content status UI remain unimplemented. No changes to production data or deployment were made.

Remaining release-critical work: separate public and private entry points and import graphs; inventory and isolate all media and protected evidence; test direct URLs and modified saves; complete the feedback and menu experience; implement authenticated dashboard and real analytics; validate save/resume and Chapter 1 playthrough against a non-production environment; audit previous deployments. Historical deployment exposure is unknown, and previously cached or downloaded artifacts cannot be recalled by a new build.

### Verification update

- `npm run lint`: passed. `npm run typecheck`: passed (also run as part of both build commands).
- `npm test`: 130 files, 1,852 tests passed. The targeted SQL and completion-screen tests are included; the earlier UI test setup failure was corrected and rerun successfully.
- `npm run test:public-audit`: 2 tests passed.
- `npm run build:private`: passed. `npm run build:public`: build generated an unsafe candidate and failed audit, finding five narrative markers and Chapter 2–3 media plus the incomplete-inventory gate.
- Release readiness estimate: **30/100**, reflecting functioning existing game and local partial implementation but unresolved critical content exposure, incomplete separation and unverified end-to-end soft-launch functionality. This is not approval to release.

Environment: use the names already present in `.env.example`; the public candidate uses Vite mode `public-soft-launch`. Never place privileged server credentials in Vite variables or the public artifact. The migration files 003 and 004 require security review and explicit production approval before application. Since no release is ready, deployment instructions are limited to not deploying the candidate; a validated deployment and rollback procedure remains to be written after the architecture and historical-hosting audit are complete.

### Complete browser regression

`npm run test:e2e`: **258 passed, 4 failed, 4 skipped** (21.2 minutes). The passed production-path test starts a V11 New Game and plays Scenes 1–50 with ten TRACE missions; it is the existing full-game build, not the unsecured public candidate or a live cloud interest test. Failures were compatibility tests: `act-i-final` timed out at 150 seconds, `chapter2-reunion` timed out at 240 seconds, `foundation` did not find its new-message indicator, and `version-history-conversation` expected installation progress 0 but observed progress already advancing. Causes were not confirmed. Four live Supabase tests were skipped by the suite configuration. Mobile, save and resume checks were exercised by individual passing tests, but the failed cases and missing public/cloud scenarios remain unresolved.

## V12 completion continuation — current checkpoint

Status: **NOT READY FOR PUBLIC RELEASE**. The underlying public/private content split has not been implemented. The generated candidate still contains later narrative and media. Do not deploy it.

The owner explicitly authorized restoring exactly these tracked QA screenshots, which the earlier `git status --short` showed clean before the full browser run and whose test sources explicitly write them: `qa/phase-03c/gcro-correction-pending-390x844.png`, `qa/phase-03c/gcro-delayed-390x844.png`, `qa/phase-03c/gcro-invalid-390x844.png`, `qa/phase-03c/gcro-refused-390x844.png`, `qa/phone-interaction/group-banner.png`, and `qa/scene01/invitation.png`. Only those six were restored. The test screenshot destinations in `phase03c-recovery.spec.ts`, `phone-interaction.spec.ts` and `v4-s30.spec.ts` now use Playwright's per-test output paths rather than overwriting tracked QA files.

`docs/V12_MEDIA_INVENTORY.json` records 114 files in `public` and source media/data extensions with sizes, SHA-256, lexical reference hints and name hints. All 114 are explicitly unclassified: this is an inventory **candidate**, not verified chapter ownership or approval to publish. Embedded metadata, generated URLs, subtitles, transcripts, shared use and additional non-asset narrative still require review. `docs/V12_IMPORT_GRAPH.json` is a conservative lexical graph: 309 source modules and 31 named later-chapter modules are reachable from the existing entry point; one module has unresolved edges. Type imports are included, and it is not a substitute for the final Vite graph or exhaustive dynamic analysis.

The artifact audit now checks hashes of filename-identified later-chapter media so that renamed byte-identical assets still fail, and rejects privileged key patterns or service-role JWTs without printing values. These are additional checks only; the unconditional incomplete-inventory failure remains. The audit cannot yet inspect arbitrary compressed content, and fails closed on recognized compressed extensions. Security tests of a truly separated public build remain impossible until that build exists.

Current checks: lint and typecheck passed; unit suite 130 files / 1,852 tests passed; artifact-audit tests 2/2 passed; three screenshot-path browser tests passed. All four previously failed compatibility tests passed in an isolated one-worker rerun without changing assertions or timeouts; the earlier full run remains 258 passed / 4 failed / 4 skipped, not a fully passing suite. The cause of the earlier failures is not established, although load-sensitive timing is plausible. The four skipped cloud tests require `V12_LIVE_TEST=1` and create actual cloud identities; no new live test identities were created in this checkpoint. Previous full-game V11 New Game-to-Scene-50 automated playthrough passed, but no new complete public playthrough, full regression rerun, direct-state tampering audit or admin UI verification was completed.

Previous Vercel deployment review remains unverified: listing projects under team `afs7` returned HTTP 403. An authorization link was requested; no deployment was inspected, modified or deleted. Previously published or cached artifacts cannot be recalled by the new build. The two prepared Supabase migrations remain unapplied. For a potential rollback, first take a verified backup and retain interest records; disabling the interest RPC can stop writes without dropping consent data. Restore the prior reviewed admin function only after considering the loss of the Chapter 2–5 publication guard. Do not run destructive rollback SQL or change migration history without environment-specific approval and validation.

Readiness estimate under the requested rubric (conservative, based only on current evidence): content separation 0/25; media separation and artifact audit 2/20; database security and authorization 7/15; Chapter 1 gameplay and ending 8/15; admin dashboard and interest 2/10; regression and compatibility 7/10; historical deployment review 0/5 = **26/100**. Unresolved later-chapter content exposure blocks release regardless of score. No commit, push, production deployment, APK or migration application was performed.

## V12 execution — latest checkpoint

**Not release ready.** This update supersedes earlier statements that migrations 003/004 had not been applied: on the user-confirmed development project `pekrbzxfcxtcrdpvvxaw`, `db push --dry-run --linked` listed only 003 and 004, and `db push --linked --yes` successfully applied both. No production deployment, Git commit, push or APK was made.

The Vite public target no longer copies all of `public`; it emits only `COMMON_PUBLIC` and `CHAPTER_01_PUBLIC` entries from the inventory after path and SHA-256 checks. The private target keeps the original public directory. Inventory status: 13 common public, 3 Chapter 2 private, 5 Chapter 3 private, 1 shared private and 92 REVIEW_REQUIRED. The five common visual/brand assets and eight avatar images were examined with their usage and metadata; unreviewed files remain excluded. This means necessary Chapter 1 audio, images and video are still missing from the candidate.

The public build resolves chapter-specific registries to empty public variants, while the private build uses original scripts, audio descriptors and evidence. This removes the direct screenplay modules and several major Chapter 2 modules from the public graph without deleting source. Some inline later-chapter text remains in shared engine/UI code: a conservative textual sample still found eight long fragments from `src/game/chapter2Recovery.ts` in the public JavaScript. The public build compiles but the existing fail-closed audit correctly exits nonzero because the inventory remains incomplete. Absence of five old audit markers is not proof of isolation. No public artifact is approved for distribution; public routes, scene manipulation and imported saves still need comprehensive security testing.

Public-mode local-save handling now detects later-campaign states before pending journal replay or normalization and refuses writes/restores that would replace or import those states. A fake IndexedDB test checks persisted and pending data remain untouched. This guard is not a complete state-tampering or cloud-restore audit.

An initial `/admin` page uses a separate Supabase auth storage key, email/password, verified TOTP MFA, and `/api/admin-overview`. The endpoint validates the access token with Supabase, requires a matching nonanonymous `aal2` user and an active ADMIN, SUPER_ADMIN or ANALYST record before using server-only credentials. It reads real counts of non-test players and playthroughs, excludes active TESTER entitlements, and fails closed when the bounded tester list cannot be checked. Browser sign-in UI and mocked server authorization tests passed; no real admin/MFA login or server endpoint with configured privileged environment has been verified. The remaining dashboard metrics, player management, audit log display, release management, support/WhatsApp, settings, heart interest and CAPTCHA are not implemented. The endpoint is not deployed. Server environment variable names are documented in `.env.example`; no credentials were added there.

Latest validation: lint passed with two React warnings; typecheck passed; full unit suite 132 files / 1,858 tests passed; targeted private Chapter 2–5 and case-file tests passed; the anonymous admin-page browser check passed. The full browser suite has not been rerun after these changes; its earlier run was 258 passed / 4 failed / 4 skipped, with all four failures passing isolated reruns. No new full public playthrough, real cloud-save/interest/admin integration test, WhatsApp test, or Vercel historical deployment audit was performed. A prior Vercel project listing returned 403 and team authorization remains pending.

Remaining release blockers include the 92 unreviewed assets, inline later-chapter content, missing Chapter 1 media, incomplete public save/import and API security verification, incomplete admin and support workflows, CAPTCHA, real-device/cloud end-to-end checks and browser regression. Readiness has not been rescored: the requested acceptance criteria are not met. Existing uncommitted work remains in the working tree.

### Follow-up verification

The last recovery-dialogue extraction moved additional inline Chapter 2 text into the private registry after the textual sample mentioned above; the previous count was measured before this extraction and has not been re-established. The public audit still fails on the incomplete inventory, and other inline narrative and indirect dependencies have not been exhaustively reviewed. The development database verification dry-run after applying 003/004 reported `Remote database is up to date`. Latest full unit run passed 132 files / 1,858 tests; latest public build compiled but failed the release audit. The full browser suite and live admin/player workflows remain unverified after the latest changes.

### Continued Chapter 1 isolation

Public builds now replace private-only Chapter 2/3 screen components at bundling time; private builds retain the originals. Public chapter metadata contains only Chapter 1 scene titles and Coming Soon labels, and the chapter menu disables Chapters 2–5. The Chapter 1 ending now also offers Return to Main Menu without requiring interest registration. Public-mode continuation, TRACE mission access, recovery percentage, telemetry and protected pilot loading have Chapter 1 boundaries; these checks do not replace server authorization or prove resistance to all state manipulation.

Inventory: 32 Chapter 1 public, 13 common public, 3 Chapter 2 private, 5 Chapter 3 private, 1 shared private, 60 REVIEW_REQUIRED. Scene 7 and 10 audio classification uses existing authored manifests/transcripts and metadata inspection; prior reports explicitly state human listening is outstanding. The public allowlist does not yet include every required Chapter 1 asset. No new protected loader, migration or audit tool was added in this continuation.

Current verification: lint passed with two existing React warnings; typecheck passed; full unit suite 133 files / 1,861 tests passed. `build:private` passed. `build:public` compiled but its audit failed because the complete reviewed inventory is unavailable. The latest full V11 New Game → Scene 50 automated playthrough passed before these most recent public-mode UI/boundary changes; it was not rerun afterward. The full browser suite, live player/admin integration, direct URL and modified-save acceptance suite remain unexecuted for the current candidate. No release score is claimed and no deployment, push, commit, APK or further database migration was performed.

### Continued isolation and browser checks

Public bundling now also replaces Chapter 2 legacy access/reunion and Chapter 2 TRACE screens with non-narrative public stubs; the full private build retains the originals. The public menu exposes Chapter 1 and marks Chapters 2–5 Coming Soon. Public metadata omits the later scene registry. Automatic Scene 11 initialization, pilot loading and later TRACE missions are suppressed for the public mode, and public telemetry is bounded to Chapter 1. This is defense in depth, not a substitute for a complete content/security audit.

The inventory now has 32 Chapter 1 public, 13 common public, 9 private/shared private and 60 REVIEW_REQUIRED entries. The Scene 7 and Scene 10 recordings were classified from their runtime manifests and existing automatic transcript reports; human listening remains outstanding. The public artifact does not yet include every Chapter 1 asset. Current `build:public` compiles but the unchanged fail-closed audit rejects the incomplete inventory; it is not releasable.

Current tests: lint passed with two React warnings; typecheck passed; full unit suite 133 files / 1,861 tests passed; private build passed. On the generated public candidate, browser checks passed for New Game plus reload, an early seeded V8 chat reload, Coming Soon cards with URL flags, and a later-chapter IndexedDB save remaining unchanged. An initial old production-only test expected no chapter menu and failed against the intentionally revised public menu; the specific public menu test subsequently passed. These checks do not cover a complete fresh Chapter 1, all modified saves, API access or live cloud behavior. Full browser regression and live admin/interest validation were not rerun. A full V11 New Game-to-Scene-50 playthrough passed before the most recent public-only changes; the private target preserves the original modules.

### Latest continuation

Public build now removes the legacy Chapter 2 access/reunion and Chapter 2 TRACE UI from its module graph, and replaces the shared chat-marker registry that previously imported the complete legacy Chapter 2 story. Sample checks found no exact long fragments from eight named private story files in the generated JS; this is not an exhaustive audit. Public-specific tests exercised the Coming Soon menu despite URL flags, a later-chapter IndexedDB save remaining byte-equivalent, New Game/reload and an early seeded chat/reload: 4 browser tests passed on the candidate. Full Chapter 1 and full browser regression remain unexecuted for the current candidate.

Media classification is now 43 Chapter 1 public, 13 common public, 3 Chapter 2 private, 7 Chapter 3 private, 1 shared private, and 47 REVIEW_REQUIRED. Human listening for call recordings and inspection of all embedded video streams remain open; unreviewed assets are excluded, including necessary Chapter 1 video. Public build compiles but fails the unchanged inventory release gate. The private build passes.

The completion screen offers a feedback text box and copy action; it explicitly says copying is not sending. WhatsApp support and actual feedback delivery remain unimplemented. The preliminary admin overview now queries real counts for identities, playthroughs, 24-hour and 7-day activity, Chapter 1 starts/completions/rate, and two interest types; unit tests use mocked server responses, and real MFA admin access and database queries remain unverified. Counts exclude marked test players and active tester entitlements. The other requested admin pages remain unimplemented.

Latest validation: lint passed with two React warnings, typecheck passed, 133 unit files / 1,863 tests passed, private build passed, public build failed its inventory audit. No new production deployment, commit, push or APK was made. The previously authorized development migrations remain applied; no additional migration was created in this continuation.

### Current public playthrough and media check

A fresh V11 public-candidate browser playthrough reached Chapter 1 completion and confirmed no Scene 11 initialization, but that first run simulated media-ended events. A strengthened rerun requiring actual Scene 10 audio metadata and video readiness failed at the Scene 10 media readiness assertion. Scene 10 videos remain excluded pending review, so Chapter 1 media playback is not yet verified and the public build is not complete. Do not interpret the initial simulated-media pass as real audiovisual acceptance.

Current media classifications: 43 Chapter 1 public, 13 common public, 3 Chapter 2 private, 7 Chapter 3 private, 1 shared private, 47 REVIEW_REQUIRED. The 11 legacy Scene 7 clips are retained for save compatibility; all Chapter 1 call audio still requires human listening. The registry separation removes the legacy Chapter 2 chat scene mapping and private UI from the public bundle, but no exhaustive security proof has been completed.

The admin overview was expanded to query Chapter 1 starts/completions and interest and active-identity counts from actual tables after server authorization. These queries and MFA login are only unit-tested with mocked responses; no live admin test has been completed. Feedback can be copied for review but is not sent; WhatsApp integration remains outstanding. The last full unit suite passed 1,863 tests before the most recent feedback and telemetry edits; focused tests passed afterward. Current release remains blocked.

### Final-completion continuation — Scene 10 evidence and MFA setup

Release remains blocked. The current public build compiles but the fail-closed audit reports an incomplete reviewed content/media inventory (47 entries still `REVIEW_REQUIRED`). No deployment occurred.

The stricter public playthrough failed while checking Scene 10 video readiness. The allowlist excludes the MP4s, so their requested URLs do not contain the required video; the earlier test advanced media using simulated events and did not establish playback. Local ffmpeg inspection of `1.mp4` shows H.264 video plus a separate AAC audio stream. Sampling one frame per second from all three clips found `2.mp4` displays the GH-DSC-03-A reference card and `6.mp4` displays a starred number ending in 09, which conflicts with the canonical warning-card number ending in 41. This contradicts the earlier report's assumption that these three files were suitable throughout. `1.mp4` samples show Sophie, but the embedded audio and entire video stream have not been independently reviewed. All three remain excluded. The owner needs corrected canonical Scene 10 video footage, or an explicit creative decision for a replacement, followed by inspection of embedded audio and visual content. Original files remain untouched.

The existing admin page now supports starting Supabase TOTP enrollment, showing its QR/setup key only within the browser session, then verifying the code before requesting admin data. The server still requires a verified nonanonymous session, AAL2 and active administrator role. The new enrollment path has not been verified with a real administrator account and must not be treated as live acceptance.

Current sequential verification: lint passed with two React warnings; typecheck passed; full unit suite passed 133 files / 1,863 tests; audit unit tests 2/2 passed; local SQL security tests 2/2 passed; private build passed; public build compiled then failed the inventory release audit. The strict Chapter 1 public playthrough still fails at video readiness. No live admin, cloud-save, interest, WhatsApp or new full browser regression tests were performed in this continuation. Earlier development migrations 003/004 were applied to the explicitly authorized development project and remote CLI subsequently reported up to date; none was applied in this continuation. No deployment, push, commit, APK or historical deployment modification occurred.

## Owner-approved Scene 10 canon revision — current work

The owner's latest instruction supersedes the earlier recommendation to replace the videos. Original video assets remain unchanged. Full-resolution inspection shows `2.mp4` includes a GH-DSC-03-A reference card with a star-like symbol and circular GH mark; `6.mp4` shows a separate starred contact card with a number ending 09 and visible inscription “DO NOT CONTACT THIS NUMBER!!”. Existing masked contact and warning-card displays now use 09, and the visible inscription is presented separately from Sophie's existing spoken paraphrase. Persisted delivered text and existing IDs are not migrated. This is partial: not every Chapter 1–5 reference or save compatibility path has been audited, and the separate spoken recording's exact wording remains to be reconciled with embedded audio.

The three videos have not been approved for public delivery: their embedded audio and complete streams have not been reviewed, and the prior sampled-frame inspection is not a spoiler audit. A strict real-playback Chapter 1 acceptance run remains unexecuted; previous simulated `ended` events are not evidence of playback. The 47 unreviewed assets and fail-closed public inventory audit remain release blockers. No deployment, APK, commit or push was made.

### Verification after the owner canon revision

Lint passed with the two pre-existing React warnings; typecheck passed; full unit suite passed 133 files / 1,863 tests. These tests do not establish embedded-audio review, real Scene 10 video playback, all-branch story consistency, or release readiness. The owner-authorized revision is not complete. Public audit and media acceptance remain blocked pending actual review; no video asset was modified or deployed.

### Continuation — support and preliminary audio transcription

Settings now includes an existing-player profile, copy Player ID, three support topics, message preview and copy fallback, version and privacy notice. The message contains only the public Player ID, profile name, progress label, version and the player's description. WhatsApp opens only after an explicit click and is available only when `VITE_WHATSAPP_SUPPORT_NUMBER` is configured with an international number; opening it does not send the message. The configuration is build-time, not yet editable in the admin dashboard. The official number has not been supplied. Focused component tests passed 2/2; actual WhatsApp/browser and live-player profile verification remain outstanding.

An offline speech-recognition pass produced tentative transcripts for embedded audio: clip 1 “Can you see me?”; clip 2 “This is the paper folder I was talking about ... Hang on, I'm turning the camera around. Can you see it clearly? I'll hold it still.”; clip 6 “I found the export first. I thought that if your number was there, maybe you knew Daniel. Maybe you could help me find him.” These are machine-generated, not human-verified transcripts. They do not establish absence of background speech, personal information, effects or spoilers. No original media was changed or approved for public delivery on this basis.
