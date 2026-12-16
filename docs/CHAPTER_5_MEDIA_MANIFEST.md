# Chapter 5 media manifest

The supplied Scene 47.02 CCTV now uses `S47_02_Part01.mp4` followed by `S47_02_Part02.mp4` at the existing Recorded footage attachment. Both originals were copied byte-for-byte and decoded successfully. The player mutes both parts. Their combined duration is about 18 seconds.

Scene 49 now has the supplied opening video and 21 Daniel reply clips. Each of the seven supplied decision recordings was split at 0, 3 and 6 seconds into the existing A, B and C runtime filenames. Every reply clip is 3.00 seconds and decoded successfully. The opening retains its original bytes. Spoken dialogue continuity at the cuts has not been reviewed by ear.

The owner supplied the Scene 46.04 and 48.04 video calls in numbered parts. The private build plays `S46_04_Part01.mp4` through `S46_04_Part04.mp4`, and `S48_04_Part01.mp4` through `S48_04_Part03.mp4`, from `src/assets/chapter5-v12/` at the existing Noah call offers. The original uploads were verified byte-for-byte by SHA-256. These seven parts supersede the missing single-file placeholders for those two calls. Other availability findings below describe the earlier inventory.

The private 50-scene Chrome playthrough accepted both calls and verified all seven parts played in order. The alternative finale declined both calls and still reached Story Complete after reload. The playback check verified sequence and decoding. Dialogue and audiovisual quality have not been reviewed.

All six V12 media checkpoints await approved files. Build-time integration looks in the chapter5-v12 directory under src/assets. Use the filenames in the per-file table below. Optional call offers and authored fallback messages are implemented. Playback with final files remains unverified.

| Asset ID | Checkpoint | Type and duration | People and spoken beats | Fallback |
| --- | --- | --- | --- | --- |
| ch05_s46_property_exterior_001 | 46.03 | WebP or JPG, 16:9 | Lucas recognizes the facility | Lucas describes the building |
| ch05_s46_noah_video_call_001 | 46.04 | MP4, 25–45 seconds | Noah and Lucas identify the exterior and discuss their uncertainty | Noah’s thread carries both speakers |
| ch05_s47_cctv_daniel_001 | 47.02 | MP4, 12–15 seconds | Daniel in a silent recorded excerpt | Hayes describes movement, then Sophie identifies him |
| ch05_s48_rescue_aftermath_001 | 48.01 | MP4, 5–10 seconds | Responders, aftermath | Hayes confirms rescue and medical assessment |
| ch05_s48_noah_rescue_call_001 | 48.04 | MP4, 20–35 seconds | Noah and Lucas react to Daniel being safe | Their reactions arrive in Noah’s chat |
| ch05_s49_daniel_video_call_001 | 49.03–49.10 | Segmented MP4, 60–120 seconds | Daniel’s hello, first meeting, warning card, secrecy, June and Adrian, Blue Boat, gratitude and goodbye | Existing Daniel portrait and full interactive chat transcript |

Daniel’s introduction uses the suffix _03. Each remaining clip uses _04_a through _10_c for its decision and response, with one reaction clip per supplied branch. The accompanying chat is the accessible text equivalent. Scene 50 remembrance and reunion photos and the original ending theme also remain pending, along with previous chapter assets.

## V13 restoration finding, 12 December 2026

The directory `src/assets/chapter5-v12/` is absent. Searches of the available Archive checkout, adjacent Archive projects, Archive downloads, local worktree folders, Git refs and LFS listing produced no exact files or pointers. Inspection of the archive member listings for 21 previously delivered APKs produced no matching filenames. The registered alternate worktree path `test-results/chapter2-final-media` is absent. No verified restoration source or original checksum was found. Every entry below remains **BLOCKED**. Submit the original approved source files under the exact names below. The property still accepts either the WebP or JPG file.

| Scene and trigger | Exact filename under `src/assets/chapter5-v12/` | Approved visual and dialogue reference | Format and duration |
| --- | --- | --- | --- |
| 46.03, `TA-S46-C3-REPLY-1` | `ch05_s46_property_exterior_001.webp` or `ch05_s46_property_exterior_001.jpg` | Same former records-storage facility exterior as Noah’s first call. Lucas recognizes the building. | Still image, 16:9. |
| 46.04, `TA-S46-C4-REPLY-1`, accept Noah’s offer | `ch05_s46_noah_video_call_001.mp4` | Noah and Lucas remain outside, identify the building and explain their uncertainty. See the 46.04 transcript. | MP4, 25–45 seconds. |
| 47.02, `TA-S47-C2-REPLY-2` | `ch05_s47_cctv_daniel_001.mp4` | Fixed, unscored past recording. Daniel shifts and lifts his head. Hayes describes it and Sophie identifies him. | MP4, 12–15 seconds. |
| 48.01, `TA-S48-C1-REPLY-2` | `ch05_s48_rescue_aftermath_001.mp4` | Single continuous police bodycam clip from the property exterior to the ambulance. Hayes’s messages carry the confirmation. | MP4, 36.25 seconds. |
| 48.04, `TA-S48-C4-REPLY-1`, accept Noah’s offer | `ch05_s48_noah_rescue_call_001.mp4` | Noah and Lucas react away from the response. Use the 48.04 transcript. | MP4, 20–35 seconds. |
| 49.03, `TA-S49-C3-REPLY-1`, accept Daniel’s offer | `ch05_s49_daniel_video_call_001_03.mp4` | Daniel during recovery in natural daylight and ordinary clothes. Use the introduction at 49.03. | Segmented MP4, 60–120 seconds total across the selected call path. |

The video aspect ratios and per-branch Scene 49 durations are unspecified in the available source. For each row below the trigger is the matching `TA-S49-C{decision}-REPLY-0` after accepting Daniel’s call. The suffix maps to the selected reply A, B or C. Continue the same visual setup as 49.03. The exact selected response and shared lines are specified in the corresponding section of the [cinematic screenplay](CHAPTER_5_CINEMATIC_RESCUE_SCREENPLAY.md).

| Scene | Exact variant filenames | Spoken beat |
| --- | --- | --- |
| 49.04 | `ch05_s49_daniel_video_call_001_04_a.mp4`, `ch05_s49_daniel_video_call_001_04_b.mp4`, `ch05_s49_daniel_video_call_001_04_c.mp4` | First meeting. |
| 49.05 | `ch05_s49_daniel_video_call_001_05_a.mp4`, `ch05_s49_daniel_video_call_001_05_b.mp4`, `ch05_s49_daniel_video_call_001_05_c.mp4` | The warning about the starred entry. |
| 49.06 | `ch05_s49_daniel_video_call_001_06_a.mp4`, `ch05_s49_daniel_video_call_001_06_b.mp4`, `ch05_s49_daniel_video_call_001_06_c.mp4` | Why he kept the investigation separate from family. |
| 49.07 | `ch05_s49_daniel_video_call_001_07_a.mp4`, `ch05_s49_daniel_video_call_001_07_b.mp4`, `ch05_s49_daniel_video_call_001_07_c.mp4` | June and Adrian. |
| 49.08 | `ch05_s49_daniel_video_call_001_08_a.mp4`, `ch05_s49_daniel_video_call_001_08_b.mp4`, `ch05_s49_daniel_video_call_001_08_c.mp4` | Blue Boat. |
| 49.09 | `ch05_s49_daniel_video_call_001_09_a.mp4`, `ch05_s49_daniel_video_call_001_09_b.mp4`, `ch05_s49_daniel_video_call_001_09_c.mp4` | Gratitude. |
| 49.10 | `ch05_s49_daniel_video_call_001_10_a.mp4`, `ch05_s49_daniel_video_call_001_10_b.mp4`, `ch05_s49_daniel_video_call_001_10_c.mp4` | Rest and goodbye. |

## Owner handoff by file

All 27 logical assets are missing. The photograph accepts either listed encoding. Current-folder, local Archive folder, Downloads, worktree, Git ref and LFS searches did not locate an original. The prior inspection also found no named asset in the 21 retained APK manifests. No file was restored. The following is the file-level inventory for owner sourcing.

| Scene | Asset ID | Filename | Expected path | Media type | Character | Original approved content | Availability | Runtime trigger | Established duration or ratio |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 46 | `ch05_s46_property_exterior_001` | `ch05_s46_property_exterior_001.webp` | `src/assets/chapter5-v12/` | Still | Lucas (recognizes it) | Former storage facility exterior, matched to Scene 46.04. | Missing, either encoding satisfies the asset | `TA-S46-C3-REPLY-1` | 16:9 |
| 46 | `ch05_s46_property_exterior_001` | `ch05_s46_property_exterior_001.jpg` | `src/assets/chapter5-v12/` | Still | Lucas (recognizes it) | Same approved exterior still, alternate encoding. | Missing, either encoding satisfies the asset | `TA-S46-C3-REPLY-1` | 16:9 |
| 46 | `ch05_s46_noah_video_call_001` | `ch05_s46_noah_video_call_001.mp4` | `src/assets/chapter5-v12/` | Video | Noah and Lucas | Outside the building. Identify the exterior and describe their uncertainty. | Missing | `TA-S46-C4-REPLY-1` | 25–45 s |
| 47 | `ch05_s47_cctv_daniel_001` | `ch05_s47_cctv_daniel_001.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Fixed, silent recording. Daniel shifts and lifts his head. Story subtitles come from Hayes and Sophie in Messages. | Missing | `TA-S47-C2-REPLY-2` | 12–15 s |
| 48 | `ch05_s48_rescue_aftermath_001` | `ch05_s48_rescue_aftermath_001.mp4` | `src/assets/chapter5-v12/` | Video | Responders | Four supplied bodycam parts joined with short picture and audio blends. Preserve Hayes's confirmation in Messages. | Present | `TA-S48-C1-REPLY-2` | 36.25 s |
| 48 | `ch05_s48_noah_rescue_call_001` | `ch05_s48_noah_rescue_call_001.mp4` | `src/assets/chapter5-v12/` | Video | Noah and Lucas | Their reactions to Daniel being safe, away from the responders. | Missing | `TA-S48-C4-REPLY-1` | 20–35 s |
| 49 | `ch05_s49_daniel_video_call_001_03` | `ch05_s49_daniel_video_call_001_03.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | First introduction during recovery, ordinary clothes and natural daylight. | Missing | `TA-S49-C3-REPLY-1` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_04_a` | `ch05_s49_daniel_video_call_001_04_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | First meeting, reply A. | Missing | `TA-S49-C4-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_04_b` | `ch05_s49_daniel_video_call_001_04_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | First meeting, reply B. | Missing | `TA-S49-C4-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_04_c` | `ch05_s49_daniel_video_call_001_04_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | First meeting, reply C. | Missing | `TA-S49-C4-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_05_a` | `ch05_s49_daniel_video_call_001_05_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | The warning about the starred entry, reply A. | Missing | `TA-S49-C5-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_05_b` | `ch05_s49_daniel_video_call_001_05_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | The warning about the starred entry, reply B. | Missing | `TA-S49-C5-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_05_c` | `ch05_s49_daniel_video_call_001_05_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | The warning about the starred entry, reply C. | Missing | `TA-S49-C5-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_06_a` | `ch05_s49_daniel_video_call_001_06_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Keeping the case separate from family, reply A. | Missing | `TA-S49-C6-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_06_b` | `ch05_s49_daniel_video_call_001_06_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Keeping the case separate from family, reply B. | Missing | `TA-S49-C6-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_06_c` | `ch05_s49_daniel_video_call_001_06_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Keeping the case separate from family, reply C. | Missing | `TA-S49-C6-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_07_a` | `ch05_s49_daniel_video_call_001_07_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | June and Adrian, reply A. | Missing | `TA-S49-C7-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_07_b` | `ch05_s49_daniel_video_call_001_07_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | June and Adrian, reply B. | Missing | `TA-S49-C7-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_07_c` | `ch05_s49_daniel_video_call_001_07_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | June and Adrian, reply C. | Missing | `TA-S49-C7-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_08_a` | `ch05_s49_daniel_video_call_001_08_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Blue Boat, reply A. | Missing | `TA-S49-C8-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_08_b` | `ch05_s49_daniel_video_call_001_08_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Blue Boat, reply B. | Missing | `TA-S49-C8-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_08_c` | `ch05_s49_daniel_video_call_001_08_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Blue Boat, reply C. | Missing | `TA-S49-C8-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_09_a` | `ch05_s49_daniel_video_call_001_09_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Gratitude, reply A. | Missing | `TA-S49-C9-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_09_b` | `ch05_s49_daniel_video_call_001_09_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Gratitude, reply B. | Missing | `TA-S49-C9-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_09_c` | `ch05_s49_daniel_video_call_001_09_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Gratitude, reply C. | Missing | `TA-S49-C9-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_10_a` | `ch05_s49_daniel_video_call_001_10_a.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Rest and goodbye, reply A. | Missing | `TA-S49-C10-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_10_b` | `ch05_s49_daniel_video_call_001_10_b.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Rest and goodbye, reply B. | Missing | `TA-S49-C10-REPLY-0` | Part of 60–120 s total |
| 49 | `ch05_s49_daniel_video_call_001_10_c` | `ch05_s49_daniel_video_call_001_10_c.mp4` | `src/assets/chapter5-v12/` | Video | Daniel | Rest and goodbye, reply C. | Missing | `TA-S49-C10-REPLY-0` | Part of 60–120 s total |

Use the matching decision and branch in the [approved cinematic screenplay](CHAPTER_5_CINEMATIC_RESCUE_SCREENPLAY.md) for the dialogue and subtitle text of the calls. The property photo and CCTV need no spoken dialogue. Produce no new rescue-aftermath dialogue unless the owner supplies an approved track. Scene 49’s 60–120 seconds is for the selected call path, not each segment. Video aspect ratios, per-branch clip durations, and final timed subtitle files have not been supplied and require owner confirmation. Do not infer timings or spoken-word differences from text fallback alone.

### Conditional production brief, if the originals cannot be supplied

- **Still:** Match the approved exterior reference used for Scene 46.04. Show the building alone in 16:9, with no added identifying address or new clue. The exact exterior reference must be supplied or approved first.
- **Scene 46 Noah call:** Use the approved Noah and Lucas portraits. Place them outside the same facility as the approved still. Show them recognising the exterior and discussing their uncertainty. Follow Scene 46.04 dialogue and subtitle wording over 25–45 seconds. Confirm framing with the owner.
- **Scene 47 CCTV:** Use the approved Daniel identity in a fixed, silent 12–15-second shot. Daniel shifts and lifts his head. Keep identification in the approved Hayes and Sophie Messages exchange.
- **Scene 48 aftermath:** Show only the responders and the approved location during the 5–10-second aftermath. Carry the rescue confirmation through Hayes’s existing Messages exchange. Confirm any audio track with the owner.
- **Scene 48 Noah call:** Use the approved Noah and Lucas portraits and show their reaction to Daniel’s safety away from the response. Follow Scene 48.04 dialogue and subtitle wording over 20–35 seconds. Confirm framing with the owner.
- **Daniel call:** Match the approved Daniel portrait and CCTV identity. Use the same natural daylight, ordinary clothing and framing from the opening through all 21 decision variants. Use the matching screenplay response and subtitles for each A/B/C clip. Preserve the total selected-path duration. Obtain review for dialogue, subtitles and timing before any output is integrated.
