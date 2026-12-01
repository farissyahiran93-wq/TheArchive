# Chapter 2 media asset manifest

The delivery paths below are destinations for approved assets. The existing Chapter 2 phone and TRACE views support text and transcript fallbacks. The owner supplied three chat PNGs. Scene 19 audio remains pending.

| Scene and cue | Delivery path | Format and framing | Availability and verification |
| --- | --- | --- | --- |
| 12 · Noah says “I have officially lost the ability to make decent coffee.” | `public/media/chat/ch02_s12_noah_failed_coffee.png` | PNG, 1448 × 1086, original landscape crop. Homemade coffee on a kitchen counter, visibly imperfect, casual indoor phone photo, no portrait, overlay or watermark. | Integrated at Noah’s existing opening message in Same Old Chaos. Playwright verified that the image decodes in the chat and opens and closes in the full-screen viewer. |
| 16 · Noah asks whether his dinner is acceptable. | `public/media/chat/ch02_s16_noah_takeaway.png` | PNG, 1122 × 1402, original portrait crop. Ordinary takeaway in a believable evening setting, natural phone framing, no overlay or watermark. | Integrated at Noah’s dinner question in his Scene 16 private chat. Playwright verified that the image decodes in the chat and opens and closes in the full-screen viewer. |
| 16 · Ana says “I found one earlier.” | `public/media/chat/ch02_s16_ana_old_memory.png` | PNG, 1448 × 1086, original landscape crop. Older campus creative festival snapshot. | Integrated as an optional attachment in Ana’s private chat. Playwright verified image decoding and opening and closing the full-screen viewer. |
| 19 · TRACE opens the partial recovered recording. | `public/media/audio/ch02_s19_recovered_audio_003.wav` and adjacent `ch02_s19_recovered_audio_003.vtt` | Mono PCM WAV, 48 kHz, 24-bit production master. WebVTT derived from the approved render. | Pending actual recording, synchronization and mobile verification. The game currently runs the complete timed transcript and saves its cursor. |

The image framing and dimensions are delivery recommendations. Verify the crop in the existing chat bubble and full-screen viewer. Check image requests, decode, responsive sizing and the empty path on failed loads. Image attachments remain optional conversation media. Opening them should have zero effect on evidence, agency, recovery or group knowledge.

For Scene 19, use the existing transcript as the script. Verify supplied audio duration and cue offsets from the actual mix before wiring playback. Generate the waveform from the approved mix and verify play, pause, replay, seek, reload and mobile playback. Retain the transcript as an independent accessible path. See the [audio production instructions](CHAPTER_2_AUDIO_MANIFEST.md).
