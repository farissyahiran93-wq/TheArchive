# V15.1 · Scene 07 R2 · Semakan integrasi tempatan

Semua 11 MP3 daripada pemilik dipadankan mengikut nombor pada nama fail. Fail dalam public/media/audio/scene07-r2 disalin tanpa pengekodan semula. WAV lama kekal. Laluan V13 yang mula memasuki Scene 07 selepas resit TA-V13-S06-CONVERSATION-COMPLETE menyimpan recording = r2. Panggilan yang sudah bermula tanpa penanda itu kekal menggunakan versi terdahulu. Tiada migrasi save, perubahan bukti, checkpoint, had 20% atau kandungan Scene 10 dan Chapter 02–05.

| Klip | Saat dalam Chrome |
|---|---:|
| 01 | 7.079 |
| 02 | 12.434 |
| 03 | 8.281 |
| 04 | 16.666 |
| 05 | 8.202 |
| 06 | 17.241 |
| 07 | 19.801 |
| 08 | 13.714 |
| 09 | 13.793 |
| 10 | 9.482 |
| 11 | 10.684 |

Jumlah 137.38 saat. Teks dalam src/content/scene07R2.ts diambil daripada pakej rakaman R2. Sebanyak 60 cue dalam src/content/scene07R2Cues.json diselaraskan dengan frasa rakaman. Ujian Chrome menyemak audio sebenar, tempoh dan teks pada titik tengah setiap cue. Semakan automatik tidak mengukur ketepatan fonem atau menilai mutu lakonan.

## Keputusan

- TypeScript, lint dan build lulus. PGlite melebihi had masa persediaan semasa larian serentak awal. Ulangan npm test -- --maxWorkers=2 lulus 1,965/1,965 dalam 156 fail tanpa perubahan timeout.
- Ujian Chrome tambahan 3/3 lulus dengan urutan semua A, semua B dan semua C. Meliputi 30 pilihan panggilan, sembilan pilihan chat, Send, reload semasa Audio 01, pemulihan draf pada Audio 03, penangguhan 10C, Remarks dan peralihan Maya. Ujian ini melompat ke tengah cue. Playthrough berasingan memainkan panggilan hingga tamat.
- Larian E2E awal menghasilkan 308 lulus, satu gagal dan lapan dilangkau. Build awam mengecualikan MP3 baharu sehingga 11 entri Chapter 01 dan hash ditambah kepada docs/V12_MEDIA_INVENTORY.json. Semua MP3 dalam build awam yang dibina semula sama dengan sumber.
- Larian penuh akhir Playwright dengan tiga pekerja, V13_SAVE_STRESS dan V13_SAVE_INTERRUPT menghasilkan 309 lulus, sifar gagal dan lapan dilangkau (317 kes). Termasuk playthrough awam dengan OAuth simulasi, had episod berbayar, V13 baharu dan migrasi V10 hingga tamat, serta kesinambungan sejarah V10/V11.
- Empat ujian checkpoint V12 dan empat ujian live kekal dilangkau. Google sebenar, domain baharu serta cloud save merentas peranti fizikal masih belum disahkan. Tiada deployment.

Log tempatan dalam dist-ssr ialah r2-media.log, r2-abc.log, r2-unit2.log, r2-full.log dan r2-final.log.

## Chapter 01 · Final Narrative Lock diluluskan

Pemilik mengesahkan “ok semua” selepas sesi Owner QA V15.1. Versi yang diluluskan merangkumi Scene 01–10, termasuk dialog R2, 11 rakaman Sophie, 60 cue sari kata, 30 pilihan panggilan dan 9 pilihan chat Scene 07 serta penamat asal Scene 10.

Kelulusan ini terhad kepada naratif Chapter 01. Ujian live yang disenaraikan di atas masih tertangguh. Tiada kebenaran deployment atau perubahan Chapter 02–05 diberikan dalam sesi ini.
