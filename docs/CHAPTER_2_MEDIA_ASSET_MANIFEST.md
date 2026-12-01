# Chapter 2 media asset manifest

The delivery paths below are destinations for approved assets. The existing Chapter 2 phone and TRACE views support text and transcript fallbacks. The owner supplied three chat PNGs and the final Scene 19 MP3.

| Scene and cue | Delivery path | Format and framing | Availability and verification |
| --- | --- | --- | --- |
| 12 · Noah says “I have officially lost the ability to make decent coffee.” | `public/media/chat/ch02_s12_noah_failed_coffee.png` | PNG, 1448 × 1086, original landscape crop. Homemade coffee on a kitchen counter, visibly imperfect, casual indoor phone photo, no portrait, overlay or watermark. | Integrated at Noah’s existing opening message in Same Old Chaos. Playwright verified that the image decodes in the chat and opens and closes in the full-screen viewer. |
| 16 · Noah asks whether his dinner is acceptable. | `public/media/chat/ch02_s16_noah_takeaway.png` | PNG, 1122 × 1402, original portrait crop. Ordinary takeaway in a believable evening setting, natural phone framing, no overlay or watermark. | Integrated at Noah’s dinner question in his Scene 16 private chat. Playwright verified that the image decodes in the chat and opens and closes in the full-screen viewer. |
| 16 · Ana says “I found one earlier.” | `public/media/chat/ch02_s16_ana_old_memory.png` | PNG, 1448 × 1086, original landscape crop. Older campus creative festival snapshot. | Integrated as an optional attachment in Ana’s private chat. Playwright verified image decoding and opening and closing the full-screen viewer. |
| 19 · TRACE opens the partial recovered recording. | `public/media/audio/ch02_s19_recovered_audio_003_final_v2.mp3` | Original mono MP3 at 44.1 kHz. Decoded duration 15.00 s. | Integrated as continuous playback. TRACE uses decoded waveform peaks and subtitles synchronized to the original media clock. A production browser test verified playback, pause, replay, captions, reload cursor and discovery on the Investigation Board. |

The image framing and dimensions are delivery recommendations. Verify the crop in the existing chat bubble and full-screen viewer. Check image requests, decode, responsive sizing and the empty path on failed loads. Image attachments remain optional conversation media. Opening them should have zero effect on evidence, agency, recovery or group knowledge.

All four packaged assets matched their source files byte for byte. The MP3 SHA-256 is `aa08139af69f2d64c637ada43212f25d4f014a32b55358b3edc383cab6cffc2a`. Its tags are `Recovered Audio 003` and `TRACE`. The transcript and Investigation Board use unidentified speaker labels. The waveform marks the unrecoverable 7.00–10.00 s interval. See the [audio verification notes](CHAPTER_2_AUDIO_MANIFEST.md).
