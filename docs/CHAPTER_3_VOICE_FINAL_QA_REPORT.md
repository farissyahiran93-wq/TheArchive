# Chapter 3 voice final QA report

## Asset and narrative review

The five scene-specific recordings and the optional telephone ambience are listed in `CHAPTER_3_VOICE_INTEGRATION_2026-12-04.md`. Source MP3s were preserved; SHA-256 comparison confirms all six runtime audio files are byte-identical to their sources. Scenes 21, 22, 25 and 29 have revised lead-ins and three scene-appropriate player responses. Scene 30 retains the records voicemail and two revised turns. The new script is limited to new Chapter 3 starts; existing save graphs and delivered text stay pinned to their previous versions.

## Calls, sound and saves

Call outcome and time are stored once per offered call in `chapter3.voiceCalls`. A declined call remains available as a recording; an interrupted answered call can also be reviewed. Answered calls record their explicit end time. State survives scene transitions and save normalization; playback never awards story progression. Records are shown in their corresponding chats rather than in a separate phone-wide call log. Three calls use the existing synthesized ringtone and end sound. Daniel's supplied ambience runs at a low effects-volume-adjusted level only while his voicemail plays. Voice player changes pause other foreground media, and backgrounding pauses playback. Browser autoplay restrictions remain in effect. There is no approved Detective Hayes portrait, so the existing anonymous avatar fallback is used.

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
