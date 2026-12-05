# Chapter 3 voice integration — 4 December 2026

## Asset and placement manifest

The original MP3s and supplied draft remain unchanged in `sources/chapter3-voice-2026-12-04/`. Runtime copies are in `public/media/audio/chapter3/`.

| Scene | Recording | Placement | Presentation |
| --- | --- | --- | --- |
| 21 | `ch03_s21_sophie_call.mp3` | Sophie, decision 10 lead | Optional incoming call |
| 22 | `ch03_s22_eli_voice_message.mp3` | Eli, decision 10 lead | Voice message |
| 25 | `ch03_s25_nora_call.mp3` | Nora, decision 10 lead | Optional incoming call |
| 29 | `ch03_s29_detective_hayes_call.mp3` | Hayes, decision 6 lead | Optional incoming call |
| 30 | `ch03_s30_daniel_old_voicemail.mp3` | Sophie, decision 6 lead | Archived voicemail |

## Dialogue and compatibility

A new `voicePolish` flag selects revised conversation around the first four recordings and the revised Scene 30 voicemail; it is set only when Chapter 3 starts after this change. Existing `voiceRevision` saves continue their earlier version, and older saves without either flag retain the original script. Existing delivered lines are never rewritten. Scenes retain ten decisions and three choices per decision; source and completion receipts, progression and later chapter scripts are unchanged. Recordings remain optional and their supplied text is available without requiring playback.

Call outcomes and timestamps are saved in `chapter3.voiceCalls`, scoped to delivered call offers. Existing records cannot be overwritten by replay, and calls can be reviewed from their original chat. Answered calls save their end time when explicitly ended; an interrupted call remains answered and its recording remains available. The Calls app derives a centralized history from saved call outcomes and delivered call or voicemail messages; it creates no second persistent log. New declines are distinct from missed outcomes, while legacy ambiguous outcomes stay labelled as such. An unknown portrait fallback is used for Hayes because no approved Hayes portrait exists.

Phone calls use the existing synthesized ringing, connection and end tones. Daniel's voicemail uses the supplied telephone ambience at a low effects-volume-adjusted level during playback; original recordings are not altered. The voice player stops other foreground media and pauses on backgrounding or removal. The audio content, perceived mix and transcript accuracy have not been manually verified.

See `CHAPTER_3_VOICE_FINAL_QA_REPORT.md` for test results and release blockers.
