# Scene 19 audio production manifest

The playable build uses a timed transcript. Deliver the two-speaker mix and a WebVTT track. The current 18-second timings below belong to the timed transcript preview. Derive the final cue boundaries by inspecting the delivered mix. Use performance and distortion that prevent reliable speaker identification. Keep the center interval unintelligible. The recording must contain no identifiable character voice, name, gender cue or recoverable dialogue within the corrupt interval.

| Preview start (s) | Preview end (s) | Cue |
| --- | --- | --- |
| 0.0 | 1.4 | Static |
| 1.4 | 5.2 | Unknown voice 01 · No. Leave the verified copy where it is. |
| 5.2 | 7.4 | Unknown voice 02 · What about the other one? |
| 7.4 | 10.0 | Corrupted audio |
| 10.0 | 14.0 | Unknown voice 01 · Daniel wasn’t supposed to see it. |
| 14.0 | 17.0 | Static |
| 17.0 | 18.0 | Recording interrupted |

The visual strip represents segment availability. Actual signal amplitude and audio playback require the recorded asset.

Use independent performers or processing that masks identifiable characteristics. Preserve natural exchanges and intelligibility of all three surviving lines. Keep static and the damaged middle distinguishable from the speaking intervals. Export the mixed mono PCM WAV at 48 kHz and 24-bit with headroom, and check the actual file duration in the player before authoring the final WebVTT. See the [delivery manifest](CHAPTER_2_MEDIA_ASSET_MANIFEST.md).
