# Chapter 3 voice final QA report

## Asset and narrative review

The five scene-specific recordings and the optional telephone ambience are listed in `CHAPTER_3_VOICE_INTEGRATION_2026-12-04.md`. Source MP3s were preserved; SHA-256 comparison confirms all six runtime audio files are byte-identical to their sources. Scenes 21, 22, 25 and 29 have revised lead-ins and three scene-appropriate player responses. Scene 30 retains the records voicemail and two revised turns. The new script is limited to new Chapter 3 starts; existing save graphs and delivered text stay pinned to their previous versions.

## Calls, sound and saves

Call outcome and time are stored once per offered call in `chapter3.voiceCalls`. A declined call remains available as a recording; an interrupted answered call can also be reviewed. Answered calls record their explicit end time. State survives scene transitions and save normalization; playback never awards story progression. Records remain available in their corresponding chats and are also derived into the Calls app without a second persistent store. Three calls use the existing synthesized ringtone and end sound. Daniel's supplied ambience runs at a low effects-volume-adjusted level only while his voicemail plays. Voice player changes pause other foreground media, and backgrounding pauses playback. Browser autoplay restrictions remain in effect. There is no approved Detective Hayes portrait, so the existing anonymous avatar fallback is used.

## Automated verification

- Typecheck, lint and production build: passed.
- Unit suite: 103 files, 1,706 tests passed after all implementation changes. The focused Chapter 3 and voice suite also passed all 10 tests.
- Chapter 3 browser playthrough: passed on both ordinary and release builds, covering 100 decisions and Chapter 4 eligibility. The release suite also ran the fresh Chapters 1–5 mobile playthrough.
- Release-build focused audio/browser tests: 4 passed, including touch interaction, declined calls and reload at 360 × 800 and 390 × 844, interrupted answered-call recovery, replay and metadata loading for all five files.
- Browser regression: the 245-test suite reached its 20-minute limit with 155 passed and 90 unfinished. Playwright resumed the 90; the tool connection was lost near completion, but `.last-run.json` recorded three failures. Those three passed on an isolated one-worker rerun (3 passed, 3.7 minutes). A separately started overlapping 97-test rerun was stopped after load-related timeouts; it is not counted as a complete run. Because the resumed run’s final aggregate output was lost, no single clean 245-test report is available.
- Browser setup: Vite's default preview config loader failed with `spawn EPERM` in the sandbox. Preview now uses the same native loader as build; browser execution also required a sandbox escalation. An initial whole-suite run used a non-release build and was stopped; a second run was stopped after a concurrent ordinary build removed its release directory. Neither is counted as complete. A Chapter 2 reunion timing assertion failed in that interrupted run; both tests in that file passed when rerun in isolation (3.6 minutes).

## Manual audio verification — release blocker

Automatic transcription tools were not available locally. None of the following has been listened to or compared against the supplied script by this implementation; each requires manual transcription/verification, speaker and pronunciation review, noise and clipping review, and comparison with the surrounding scene before release:

- [ ] `ch03_s21_sophie_call.mp3` — Sophie, Scene 21.
- [ ] `ch03_s22_eli_voice_message.mp3` — Eli, Scene 22.
- [ ] `ch03_s25_nora_call.mp3` — Nora, Scene 25.
- [ ] `ch03_s29_detective_hayes_call.mp3` — Hayes, Scene 29.
- [ ] `ch03_s30_daniel_old_voicemail.mp3` — Daniel, Scene 30.
- [ ] Check `telephone-ambience.mp3` for content, level, clipping and intelligibility when mixed with Daniel.

The supplied script is provisional. The Scene 30 assertion about the differences is Daniel's recorded claim, not established forensic fact. No release readiness is claimed while these checks or critical browser regressions are outstanding.

## Chapter 3 closure — call history and artwork

The Calls app now derives its list from delivered call/voicemail messages and existing saved call outcomes; it does not maintain a second persistent call store. It shows Chapter 3 incoming, answered, newly declined, legacy missed-or-declined calls and Daniel’s delivered voicemail, plus identifiable existing Chapter 1, 4 and 5 call receipts. Each item carries a chapter/scene reference rather than an invented in-world clock time. Recording controls are available for the Chapter 3 clips once the call is resolved, and entries navigate to the associated chat. Existing records that collapsed declined and missed are labelled ambiguously rather than reinterpreted. Some historical states do not retain an earlier outcome or timestamp, so the UI cannot reconstruct information never saved.

Artwork was already committed separately in `84fddf52` before this closure work. The supplied cover is referenced on the Chapter 3 menu card. The supplied waterfront group photo is stored but not connected to Scene 24, whose dialogue has not delivered it; changing that narrative remains outside this task. The image shows seven people but does not label their identities, so individual identity matching has not been verified. No Hayes portrait was supplied or generated.

The five script/audio comparisons and the voicemail mix remain manual release blockers; see the checklist above.

The Chapter 3 narrative is frozen at the accepted baseline for this closure. Further Chapter 4 media work requires a separate instruction.

## Final closure results — 5 December 2026

- Typecheck, lint, ordinary production build and release build passed. The final unit suite passed 104 files / 1,711 tests.
- All 245 browser tests passed in ten batches of 20–25; no test was skipped or required retry in this final batch run. The detailed per-test record is `CHAPTER_3_BROWSER_REGRESSION_RESULTS.md`.
- After that run, a code review found a legacy Chapter 5 call-history label that could revert to “incoming” after scene transition. The selector was corrected to use its persisted player message. The final build passed the 15 focused unit tests and a rerun of batch 01 (25 browser tests), including the full Chapters 1–5 playthrough, Chapter 3 call history, save/reload and mobile touch. Batches 02–10 ran on the immediately preceding build; this distinction is retained in the individual-results report.
- Earlier runs recorded intermittent legacy timeouts and an interruption when the environment date changed. No assertion was weakened. The final ten batches all completed successfully.
- Audio/transcript matching and the voicemail ambience mix have not been verified by listening. Those manual checks remain release blockers. Chapter 3 narrative is frozen at the accepted baseline; no Chapter 4 media changes were made.
