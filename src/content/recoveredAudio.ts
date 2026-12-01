interface AudioCue { at: number; text: string; speaker?: 'UNKNOWN VOICE 01' | 'UNKNOWN VOICE 02' }

export const recoveredAudio = {
  src: '/media/audio/ch02_s19_recovered_audio_003_final_v2.mp3',
  duration: 15,
  damaged: { start: 7, end: 10 },
  peaks: [19, 21, 23, 17, 18, 58, 51, 49, 17, 8, 58, 48, 56, 47, 49, 94, 54, 48, 57, 51, 28, 14, 8, 8, 8, 7, 8, 72, 66, 68, 63, 78, 9, 7, 8, 7, 8, 68, 66, 56, 63, 61, 66, 56, 76, 57, 42, 70, 30, 31, 31, 69, 36, 100, 63, 51, 49, 62, 36, 43, 67, 56, 43, 8, 7, 8, 9, 8, 10, 57, 78, 89, 70, 69, 69, 59, 67, 66, 66, 88],
  cues: [
    { at: 0, text: '[Low electrical static]' },
    { at: 0.9, speaker: 'UNKNOWN VOICE 01', text: 'No. Leave the verified copy where it is.' },
    { at: 5.12, speaker: 'UNKNOWN VOICE 02', text: 'What about the other one?' },
    { at: 7, text: '[AUDIO SEGMENT UNRECOVERABLE]' },
    { at: 10, speaker: 'UNKNOWN VOICE 01', text: "Daniel wasn't supposed to see it." },
    { at: 13, text: '[Heavy static]' },
    { at: 14.9, text: '[RECORDING INTERRUPTED]' },
  ] as AudioCue[],
}
