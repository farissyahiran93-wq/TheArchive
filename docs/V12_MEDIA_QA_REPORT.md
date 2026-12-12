# V12 media QA report — incomplete

Date: 9 December 2026. This is a partial audit, not release certification. Existing working-tree changes were preserved. No gameplay or media files were changed.

## Checks performed

- `npm run build:private`: passed; build success does not verify media playback or access controls.
- `npm run build:public`: application build completed, then release audit failed: no complete reviewed Chapters 2–5 content and media inventory. Vite also reported unresolved-at-build-time URLs for chapter-03-cover.png and two wallpaper paths; runtime resolution has not been checked, and warnings alone do not prove broken references.
- Playwright media, Chapter 3 voice and Chapter 5 browser test launch failed before execution with `spawn EPERM`; no test passed and no browser playback was observed. The preceding shell reported process/pipe access denial.
- Existing inventory: 114 public/src records, including 47 requiring review. It excludes other project locations and uses lexical references; it is not a complete asset count. Existing V11 results are historical, not this run's validation.

## Open verification

Run separate private and public browser playthroughs, including all 50 scenes, image decoding, audible audio, video, answer/decline, replay, saved media after reload, mobile viewport, fallback, evidence registration and progression. Confirm the Scene 10 video imagery and audio against the owner's current canon. Verify public direct URLs, bundles, modified saves, caches and all restricted content, then complete an independent inventory review. No creative listening, privacy, identity, transcript, timing or release-approval review has been completed here.

The public gate failure is a release blocker; it does not itself demonstrate zero leakage. Do not deploy the candidate. The Chapter 1–5 completeness percentages, integration score and soft-launch score are undetermined because their mandatory approved denominators and verified results are not established. Missing, integrated, unused, duplicate and broken totals are likewise undetermined. The partial inventory reports 47 pre-existing review classifications, not the total number of assets needing human review across the whole project.

- `npm test`: 134 files and 1,865 tests passed. Lint and typecheck were invoked in a combined shell command; their individual exit statuses were not captured, so they are not reported as passes. The shell displayed intermittent process/pipe access errors.

## Browser continuation — 9 December 2026

The earlier error was `Error: spawn EPERM` during `npx playwright test ...`; the restricted shell also reported denial opening a local process pipe. Chrome exists at `C:\Program Files\Google\Chrome\Application\chrome.exe`. Running the existing tests with approved elevated local process permissions resolved the launch failure. This establishes an environment-permission cause for the earlier failure, not the exact underlying OS policy.

- `npx.cmd playwright test tests/e2e/phase05-media.spec.ts tests/e2e/chapter3-voice.spec.ts tests/e2e/chapter5.spec.ts --project=compatibility --workers=1`: 3 passed. Project tags selected the three Phase 05 tests only. They verified six gallery PNGs in the UI, item-lock request guards, reload, full-image failure fallback and Sophie portrait fallback. No Chapter 3 or 5 production-tagged tests ran in this command.
- `$env:PLAYWRIGHT_PORT='4194'; npx.cmd playwright test tests/e2e/chapter3-voice.spec.ts --project=production --workers=1`: 4 passed. Seeded Chapter 3 calls tested decline and answer, reload, call recording access, 360/390px layout and metadata for five files. The test invokes `play()` on the Sophie recording; it does not establish audible content, speech accuracy, full play duration or human review.

These are fixture-based, focused tests in Chrome, not a fresh 50-scene playthrough or public-release certification. Chapter 1 public separation and full private playthrough remain open. Previous report language saying no browser playback was observed applies to the prior attempt, before this continuation.

### Scene 10 concern

The implementation's second video is shown at the VD_02 cue while the transcript says Sophie is showing the card, but the current canon document identifies that footage as the reference card and video 6 as the separate warning card. This is a static cross-document continuity concern, not a completed visual/audio reinspection. Owner videos, dialogue and evidence state were left unchanged pending a verified correction. The `DO NOT CONTACT THIS NUMBER!!` visual inscription and masked `09` are in code; the existing spoken paraphrase is different and remains awaiting audio review.

### Scoring

All requested scores remain N/A. A meaningful denominator requires a reviewed mandatory asset list and full route/creative validation. The physical count is 15,672 scanned paths and 12,081 hashes including test artifacts; the defined candidate set is 184 paths / 152 hashes. Neither is a verified unique game-source total. Integrated, unused, mandatory missing, broken and human-approval totals are not yet established.

### Separate candidate runs

- Private production build: `PLAYWRIGHT_PORT=4194` with `tests/e2e/chapter5.spec.ts --project=production`: 1 passed, exercising Chapter 5 from a seeded Chapter 4-complete save. Its own description says “without new media”; it does not verify unavailable videos or a New Game route.
- Public candidate: `PLAYWRIGHT_PORT=4214`, `PLAYWRIGHT_RELEASE_DIR=dist-ssr/public-soft-launch-candidate`, and `tests/e2e/public-chapter-boundary.spec.ts tests/e2e/public-chapter1-playthrough.spec.ts --project=production`: 2 passed, 1 failed. Menu and later-save boundary tests passed; the Chapter 1 playthrough reached Scene 10 and failed waiting for video 1 metadata (`readyState >= 1`). `dist-ssr/public-soft-launch-candidate/media/video/scene10-owner/1.mp4` does not exist, whereas the private build contains it. `vite.config.ts` excludes `REVIEW_REQUIRED` media from public output and all three videos remain in that classification. This confirms the missing public-candidate video path, not that the video is approved for public distribution. Do not change the classification merely to pass the test: privacy/spoiler and audio review remain outstanding.

The boundary tests establish UI behavior for their fixtures, not that downloadable public code and assets contain no future spoilers. The build's fail-closed audit remains a release blocker.


### Scene 10 sampled frames

Using the locally installed ffmpeg, eight approximately one-second-spaced frames were extracted from each original video for visual review. Video 1 shows Sophie on the front camera. Video 2 changes from Sophie to the folder and a card visibly marked GH-DSC-03-A, with a star-like symbol and circular GH mark. Video 6 begins on a distinct handwritten star/number/warning card, then returns to Sophie. This confirms the content/sequence concern above. The warning card shows a masked number ending 09 and a faint warning; other partially masked number-like strings are also visible on nearby cards. No conclusion that these are real personal data can be drawn from the images; the footage still needs complete privacy and embedded-audio review. Sampling frames is not continuous playback, lip-sync or full-content inspection. The source videos were unchanged. Contact sheets are local QA derivatives under `artifacts/v12-media-review/` and can themselves contain spoiler/private-looking text.


### Missing-video fallback fix and validation

`MasterScene10Media.tsx` now displays a status message if a Scene 10 video errors, while leaving the existing audio/subtitles and choice progression active. No asset, script, save receipt or release classification changed. A temporary copy of the existing Scene 9–10 browser test intercepted `1.mp4` with a failed request and asserted that the fallback was visible and the VD_01 audio element remained present; the complete test passed in compatibility Chrome (1 passed). This verifies the displayed fallback and continued scripted progression under that simulated failure, not actual sound output. The temporary test was removed after execution; the original regression remains unchanged.

After the UI change, `npm run typecheck` passed; `npm run lint` passed with three existing warnings; `npm test` passed 134 files / 1,865 tests; and `npm run build:private` passed with chunk-size/import warnings. The earlier public playthrough failure occurred before this fallback change and remains a valid finding that the actual video is absent; the fallback is not release approval.


### Continuous private browser run

`PLAYWRIGHT_PORT=4234 npx.cmd playwright test tests/e2e/chapter1-release-continuity.spec.ts --project=production --grep "V11 New Game completes" --workers=1`: **1 passed** in 6.0 minutes. The existing mobile V11 test starts a New Game and exercises Scenes 1–50 and ten TRACE missions. It is an automated route using fixture controls and simulated media `ended` events; it does not inspect every response branch, play every recording to completion, confirm audible speech or perform a human visual/privacy review. The test built its runtime before the subsequent missing-video fallback edit; that edit was separately browser-tested as described above. This replaces the earlier statement in this report that a continuous browser run had not been performed, but does not make the media audit complete.


### Scene 10 six-video integration

Owner-supplied video files 3–5 were copied unchanged and connected to VD_03–VD_05. The existing clips 1, 2 and 6 remain in place. Chrome compatibility test `tests/e2e/master-scene09.spec.ts` passed after checking clip URLs 1–6 and loaded video data (`readyState >= 2`) for clips 1–5; it uses simulated audio end events and does not verify audible speech or the full uninterrupted video durations. Typecheck, lint (three existing warnings), 1,865 unit tests and the private build passed. The full E2E suite and public candidate playthrough were not rerun. Public distribution remains blocked on existing review; no new public approval is implied.


## Scene 10 final-polish continuation — 9 December 2026

**Status: incomplete creative acceptance and not approved for public release.** Sampled frames were inspected previously and source screenshots exist under `artifacts/v12-media-review`. The following spoken descriptions are the existing *separate MP3 transcript/cue*, which was automatically transcribed and has not been independently listened to; they are not a transcript of the MP4 embedded audio. The embedded audio is muted by the existing runtime. Do not treat the table as a human listening or lip-sync approval.

| Video | Sampled visual / apparent purpose | Trigger and player interaction | Separate MP3 cue, subtitle, embedded audio and approval |
| --- | --- | --- | --- |
| 1 | Sophie on front camera; call begins. | VD_01 after explicit consent; three replies and Send. | Existing cue asks whether player can see her. Subtitle wording/timing and embedded speech unverified; public review pending. |
| 2 | Sophie opens a folder; camera shows reference card GH-DSC-03-A. | VD_02 after VD_01 response; three replies and Send. | Existing cue refers to “the card”; it does not distinguish the reference from the later warning. A source label now identifies the visible reference. Audio wording, timing and public approval remain unverified. |
| 3 | Reference-card view changes to separate cards including starred 09. | VD_03 after VD_02 response; three replies and Send. | Existing cue identifies the starred number and expresses uncertainty. Audio, subtitle timing and privacy review pending. |
| 4 | Sophie picks up the starred card and brings it closer. | VD_04 after VD_03 response; three replies and Send. | Existing cue points to faint writing. The video may reveal writing before the next spoken line. Audio and timing unverified. |
| 5 | Close view of the starred card and warning. | VD_05 after VD_04 response; no extra decision. | The visible inscription reads “DO NOT CONTACT THIS NUMBER!!”; existing separate-audio transcript uses a paraphrase. Human listening and subtitle accuracy review pending. |
| 6 | Warning card initially visible, then Sophie on camera. | VD_06 follows VD_05 automatically, then hold/fade and chapter completion. | Existing separate-audio cue ends with Sophie's regret. Embedded audio, synchronization, wording and public approval remain unverified. |

Videos 3–6 depict a plausible visual progression, but the above is sampled-frame evidence, not proof of the full videos' chronological continuity or speech. All six original files remain unchanged. The player choices are persisted and require Send; Sophie does not currently have a branch-specific spoken response after each choice. The whole transcribed Sophie line is displayed at clip start, not synchronized as word-level subtitles; video clips loop muted under separate MP3s. Accordingly this does not yet satisfy the requested natural dialogue, exact subtitle timing or synchronization acceptance.

### Number continuity — developer spoilers

The 2026-11-05 canon lock describes Rowan taking the unrelated player's enquiry number through internal administrative access and planting it in a derived export; Sophie sees that labelled copy. Daniel compares it to a retained baseline and writes a separate physical warning; the exact access/custody chain and how he obtained the baseline remain authoring decisions. This explains why he can preserve a suspicious record and card without knowing the player personally. Scene 42 of `src/content/chapter5Screenplay.ts` supports an independently surviving earlier contact export without the player's number, a later copy with it, an enquiry association and no personal relationship; Scene 44 associates the manipulation with Rowan. Do not disclose Rowan in Chapter 1. The `Previous Revision` recovered in Scene 28 instead concerns June's account and a removed statement; it must not be equated automatically with the contact-export baseline. The earlier canon-lock source includes historical Unknown identity planning superseded by `THEARCHIVE_UNKNOWN_V9_CANON.md`. Any new detail about source access or timing needs owner-approved authoring and independently corroborated in-game evidence.


A temporary derivative of `tests/e2e/master-scene09.spec.ts` ran in compatibility Chrome with each of videos 1–6 explicitly played and each media clock observed beyond 0.2 seconds. It passed (1 test); it also exercised incoming call decline/callback, choices, Send, reload during the call and completion. Audio end events were simulated, and the test does not check video/audio synchronization, continuous listening, every branch, replay or public delivery. The temporary derivative was removed. Typecheck and lint passed after the reference label change (lint retains three pre-existing warnings).


After the label change, a new local public candidate was generated and its build-time audit again failed closed because the reviewed Chapter 2–5 inventory is incomplete. With all six review-required videos excluded, the updated public Chapter 1 browser test passed using the existing audio/subtitle fallback and reached the Chapter 1 completion / coming-soon screen (1 passed). Its audio endings are simulated and the pass does not establish public artifact spoiler isolation or release readiness. Unit tests passed 134 files / 1,865 tests. No deployment was performed.


## Narrative continuity continuation

Scene 10 adds persisted text replies to each of ten decisions and three choices, with no new player gate or alteration to the twelve MP3s or six videos. Audio remains separate and videos muted. The footage is approximately 8.04 seconds per clip. MP3 durations (ffmpeg container metadata) are VC_01–06: 11.21, 12.93, 10.34, 10.97, 12.41, 13.64 seconds; VD_01–06: 8.78, 11.00, 15.02, 10.68, 7.21, 15.41 seconds. Videos loop while the audio runs, so timing and lip-sync cannot be assumed. All six MP4 embedded audio tracks and all twelve MP3s require owner listening: check exact words, speaker identity, private information, pacing, lip movements, card identity and whether “DO NOT CONTACT THE STARRED NUMBER” is a spoken paraphrase of the visual inscription. Current unverified transcripts and branch text are in `src/content/masterScene10Media.ts` and `docs/THEARCHIVE_CH1_SCENE10_MEDIA_SCREENPLAY.md`. Do not enable embedded audio concurrently with the external MP3. See `V12_PLAYER_NUMBER_CONTINUITY_AUDIT.md` for canon distinctions and outstanding provenance questions.


### Verification of branch-reply change

- Typecheck and lint passed (three pre-existing lint warnings); private build passed. Vitest: 134 files and 1,866 tests passed, including all 30 scene-reply combinations, Send-only delivery, consent deferral and normalized-save retention.
- Focused `master-scene09.spec.ts` compatibility browser test passed, including display of a newly sent Sophie reply and existing Scene 10 interaction. The test simulates audio completion.
- Production V11 New Game browser run `chapter1-release-continuity.spec.ts --grep "V11 New Game completes"` passed through Scenes 1–50 and ten TRACE missions (6.4 minutes of test time). The test uses simulated audio completion for many clips; it is not a full-duration audio/listening review or coverage of every response branch.
- The public candidate Chapter 1 playthrough passed with missing-video fallback and reached the coming-soon ending. Two public-boundary tests separately passed against the candidate. The public build command nevertheless failed its fail-closed audit because a complete reviewed Chapter 2–5 inventory is unavailable; no public-release approval or spoiler-isolation claim follows.
- The full default E2E suite was launched with two workers. Its public-specific boundary tests failed against the default private production build, while the same tests passed against the public candidate above. The suite is still running at this checkpoint; do not report it as passed.


Final Chapter 4 dialogue correction: fresh typecheck, lint and private build passed; all 1,866 unit tests passed. The public build produced an artifact but failed its unchanged inventory release gate. Three public-specific browser tests (two chapter boundaries and the complete Chapter 1 ending) passed against that candidate. A fresh 270-test default browser suite was started on the final code; its first three public-specific tests failed when run against its default private build. They are not evidence of a public-candidate failure. The earlier full New Game playthrough passed before the final Chapter 4 one-line correction; the final-code full-suite playthrough remains in progress at this checkpoint. Audio endings in these scripted tests are simulated.

The final-code V11 production New Game browser test subsequently passed Scenes 1–50 and all ten TRACE missions (6.1 minutes). It still uses simulated audio completion and follows one automated path. The 270-test default suite continues at this checkpoint; the three known public-only tests fail when that suite targets the private build, and separately passed against the public candidate.


### Full-suite session interruption — 10 December 2026

The 270-test default Playwright run continued past 144 indexed tests. Three public-specific tests failed against the default private production build; all three passed when run separately against the public candidate. V10 and V11 continuous playthroughs passed; the V11 run covered Scenes 1–50 on the final Chapter 4 correction. The execution host was replaced while the suite was running, and its terminal session and final summary were lost. Results for all remaining tests and the overall run cannot be established from the surviving output; the full suite must be rerun or recovered before claiming completion. Some live cloud tests were explicitly skipped. This interruption does not invalidate the separately recorded focused results.

### Human listening checklist — Scene 10

Not listened to by this audit. Timestamps below span each entire file based on container metadata; check speech, missing words, privacy, noise, clipping, volume, pacing and subtitle/lip alignment. The MP3 text is the existing automatic transcript, not verified speech.

| File | Review interval | Existing transcript or visual checkpoint |
| --- | --- | --- |
| `public/media/audio/scene10-owner/SOP10_VC_01.mp3` | 00:00–11.21 s | Hey, it's Sophie. I'm sorry to call so suddenly. Are you somewhere you can talk? I... I found something in Daniel's things and I didn't want to put it in a message. |
| `public/media/audio/scene10-owner/SOP10_VC_02.mp3` | 00:00–12.93 s | Remember those old paper folders I said I hadn't gone through properly? I went back to them this morning. Not the contact export. The actual papers Daniel left in our family folder. I think I overlooked something important. |
| `public/media/audio/scene10-owner/SOP10_VC_03.mp3` | 00:00–10.34 s | There was a small card tucked behind some old receipts. It wasn't labeled. It wasn't with his computer stuff. If I hadn't pulled everything out, I probably wouldn't have seen it at all. |
| `public/media/audio/scene10-owner/SOP10_VC_04.mp3` | 00:00–10.97 s | There are a few words written on it. The handwriting looks like Daniel's, the way he makes his letters especially, but I can't prove he wrote it. I just know it looks painfully familiar. |
| `public/media/audio/scene10-owner/SOP10_VC_05.mp3` | 00:00–12.41 s | And there's a little star beside a phone number, the same sort of mark we talked about after Lucas questioned that contact in the group. I checked the digits against the export. I didn't want to believe what I was seeing. |
| `public/media/audio/scene10-owner/SOP10_VC_06.mp3` | 00:00–13.64 s | I keep staring at this card, trying to find a less frightening explanation. Would you mind switching to video? I want you to see it for yourself. I can hold it up to the camera. You don't have to share anything back. Just please look at it. |
| `public/media/audio/scene10-owner/SOP10_VD_01.mp3` | 00:00–8.78 s | Hey, can you see me? Okay, sorry, my hands are shaking a little. I haven't shown this to anyone else yet. |
| `public/media/audio/scene10-owner/SOP10_VD_02.mp3` | 00:00–11.00 s | This is the paper folder I was talking about, and here, this is the card. Hang on, I'm turning the camera around. Can you see it clearly? I'll hold it still. |
| `public/media/audio/scene10-owner/SOP10_VD_03.mp3` | 00:00–15.02 s | Look beside the star. That number? It's yours. It's the number I used when I first asked you about Daniel. I compared every digit. It matches the contact export. I don't understand how it got onto a card in his folder. |
| `public/media/audio/scene10-owner/SOP10_VD_04.mp3` | 00:00–10.68 s | There's writing underneath it. I nearly missed it because it's so faint. I'm going to bring the card closer. Please look at the words, not just the number. It says... |
| `public/media/audio/scene10-owner/SOP10_VD_05.mp3` | 00:00–7.21 s | DO NOT CONTACT THE STARRED NUMBER. That's what it says, right there under your number. |
| `public/media/audio/scene10-owner/SOP10_VD_06.mp3` | 00:00–15.41 s | I found the export first. I thought that if your number was there, maybe you knew Daniel. Maybe you could help me find him. I had no idea this card was in the folder. He was warning someone not to contact that number. But… I already did. |
| `public/media/video/scene10-owner/1.mp4` | 00:00–8.04 s | Sophie on camera; MP4 speech not verified. Inspect embedded sound separately; runtime mutes it. |
| `public/media/video/scene10-owner/2.mp4` | 00:00–8.04 s | Folder to GH-DSC-03-A reference card; distinguish it from the warning card. Inspect embedded sound separately; runtime mutes it. |
| `public/media/video/scene10-owner/3.mp4` | 00:00–8.04 s | Reference card transitions to multiple cards, including starred number ending 09. Inspect embedded sound separately; runtime mutes it. |
| `public/media/video/scene10-owner/4.mp4` | 00:00–8.04 s | Starred card lifted closer; writing may become visible. Inspect embedded sound separately; runtime mutes it. |
| `public/media/video/scene10-owner/5.mp4` | 00:00–8.04 s | Close view of starred card and “DO NOT CONTACT THIS NUMBER!!”. Inspect embedded sound separately; runtime mutes it. |
| `public/media/video/scene10-owner/6.mp4` | 00:00–8.04 s | Warning card followed by Sophie on camera; inspect masked neighboring number-like strings. Inspect embedded sound separately; runtime mutes it. |

### V13 Scene 10 six-video acceptance matrix — technical and sampled visual review

11 December 2026. Status: **partial; human audiovisual acceptance outstanding**. The current original MP4 files were individually opened in headless Chrome through local file URLs; each decoded and advanced to about 1.36 seconds without a media error. Each reported duration 8.042667 seconds (video 1: 720×1280; videos 2–6: 360×640). This does not constitute viewing every frame or checking sound. Current screenshots are `artifacts/v12-media-review/current-video-{1..6}.png`. The visual observations below additionally use the earlier eight-frame contact sheets in the same folder; those sheets were produced and documented in the earlier sampled-frame section above. No original media was modified.

| Source / position | Runtime trigger and progression | Expected and observed visual content | Sound, subtitle, choices and remaining verification |
| --- | --- | --- | --- |
| `1.mp4` / 1 | Scene10 video consent after VC_06, connecting, VD_01 | Front camera shows Sophie; current 1.36 s sample confirms. | VD_01 offers three replies and explicit Send to advance. MP4 is muted by runtime; human listening of embedded audio and external VD_01 MP3, transcript and lip-sync remains open. |
| `2.mp4` / 2 | After VD_01 response, VD_02 | Sophie handles the folder; historical contact sheet shows a separate reference card `GH-DSC-03-A` with star-like mark and GH seal. Current sample shows Sophie with folder. | VD_02 has three replies and Send. Verify audible external speech, subtitles, pacing and whether footage fits the spoken card reference; MP4 embedded track is muted. |
| `3.mp4` / 3 | After VD_02 response, VD_03 | Reference card transitions to several masked numbered cards; one bears a star and ends `09`. Current sample shows the three cards. | VD_03 has three replies and Send; audio/subtitle and privacy review of other masked number-like strings remain open. Embedded sound muted. |
| `4.mp4` / 4 | After VD_03 response, VD_04 | Starred card is selected and lifted toward camera; current sample shows hand approaching it. | VD_04 has three replies and Send; audio/subtitle alignment and readability during real playback remain open. Embedded sound muted. |
| `5.mp4` / 5 | After VD_04 response, VD_05 | Close-up of the separate starred card ending `09`; faint inscription appears as “DO NOT CONTACT THIS NUMBER!!” on samples. | VD_05 has no player choice and leads to VD_06 when its external MP3 ends. Exact spoken wording, subtitle matching and card readability on actual mobile devices still need human review. Embedded sound muted. |
| `6.mp4` / 6 | Following VD_05, VD_06 | The warning card is shown, then the front camera returns to Sophie in earlier contact sheet; current 1.36 s sample shows card. | VD_06 has no player choice; MP3 completion starts the hold/fade/ending. Verify actual speech, lip-sync and final transition independently; embedded sound muted. |

Code mapping and triggered progression are read from `MasterScene10Media.tsx`, `masterScene10.ts` and `masterScene10Media.ts`. The V13 private end-to-end test recorded in `V13_IMPLEMENTATION_CHECKPOINT.md` traversed the six source URLs and normal audio completion; that is not an independent human audio or visual acceptance. Separate MP3 transcripts and precise listening intervals are in the preceding checklist. No actual listening was performed in this review; all twelve MP3s and six embedded tracks remain review items. Runtime uses looped muted video alongside separate MP3 audio, so playback alone cannot certify timing, lip synchronization, privacy, or content correctness. The public candidate still excludes unreviewed video assets and is not release-approved.
