# The Archive V11 — audit penstabilan

Baseline tempatan ialah `c90e0fe1`. Hash tree merge sama dengan parent pertama, jadi merge sejarah itu tidak mengubah kod, dialog atau aset V11. Semakan ini menggunakan feature freeze dan mengekalkan 50 scene, watak, ending dan save yang sudah wujud.

## Kempen dan TRACE

| Chapter | Scene | Checkpoint TRACE V11 | Semakan |
| --- | --- | --- | --- |
| 1 | 01–10 | 001 · Digital Archive · 10%, 002 · Missing Hour · 20% | New Game, mesej Sophie selepas reload, Cipher, pilihan dan Send, June Thread, Missing Hour, draf panggilan dan handoff. |
| 2 | 11–20 | 003 · Contact Export · 30%, 004 · Recovered Audio · 40% | Kedua-dua misi dengan swap sebenar, petunjuk dan resit. Laluan keserasian menguji 100 keputusan, audio dan peralihan ke Chapter 3. |
| 3 | 21–30 | 005 · Scene 23 · 50%, 006 · Scene 28 · 60% | Validasi checkpoint, peralihan selepas receipt, laluan browser 100 keputusan daripada save sedia ada dan ujian rakaman Chapter 3. |
| 4 | 31–40 | 007 · Scene 35 · 70%, 008 · Scene 39 · 80% | Validasi checkpoint dan laluan browser 100 keputusan daripada save sedia ada, termasuk paparan panggilan teks dan reveal yang kekal selepas reload. |
| 5 | 41–50 | 009 · Scene 45 · 90%, 010 · Scene 48 · 100% | Validasi checkpoint dan laluan browser 100 keputusan daripada save sedia ada, terima/tolak tawaran video, serta ending yang boleh dibuka semula. |

Scene 4 mempunyai sepuluh keputusan. Pemain memilih respons dan menekan Send sebelum Cipher membalas. Selepas pemain menyelesaikan blok pertama, Cipher membincangkan cebisan June dalam Scene 5. Ujian menggunakan respons bercabang, reload dan swap sebenar. Semakan ini belum menilai setiap kombinasi pilihan atau keaslian emosi setiap cabang dalam semua 50 scene.

## Pembaikan

- Menu Continue kini mengiktiraf save dengan mesej pembukaan Sophie yang masih dijadualkan. Ujian produksi reload sebelum mesej, kemudian mengesahkan ia dihantar sekali.
- Save V11 semasa menunggu misi 005–010 kini sah. Validasi V10 masih menolak keadaan menunggu V11. Satu playthrough V11 sebelum pembaikan berjaya melalui Chapter 1–2 dan tersekat pada penulisan save selepas Scene 22.
- Peratus terminal dan paparan arkib V11 menggunakan receipt kemenangan sepanjang 001–010. Petunjuk naratif kekal pada beat masing-masing.
- Selepas pemulihan pertama, terminal boleh membuka semula viewer TRACE sedia ada. June Thread tersedia dalam modul Messages. Viewer menggunakan peratus V11 dan tidak menawarkan misi V10.
- Dua ujian browser V10 kini memulakan save keserasian secara jelas. Ujian V11 bermula dengan New Game pada URL biasa. Build Playwright diasingkan daripada output build biasa supaya ia tidak hilang semasa ujian.
- Tambahan ujian meliputi respons Cipher, reload checkpoint lewat, tablet dan desktop, serta laluan New Game V11 dari Scene 1 hingga Scene 50.

## Media

Chrome dalam build release berjaya decode 57 gambar dan memuat data awal bagi 45 fail audio/video di `public/media` (31 MP3, 11 WAV, 3 MP4). Ini berserta ujian khusus untuk gambar Chapter 2, Recovered Audio 003, pemulihan kedudukan audio dan beberapa panggilan. Pemeriksaan aset mengesahkan fail boleh dimuat. Semakan pendengaran, sebutan, padanan skrip dan adunan audio masih terbuka.

| Chapter | Fail atau verifikasi yang masih diperlukan |
| --- | --- |
| 3 | Potret Hayes belum diluluskan. Foto waterfront sudah tersedia tetapi belum dihantar dalam Scene 24. Lima rakaman perlu dibandingkan dengan skrip dan adunan voicemail didengar. |
| 4 | Foto sejarah June Ellis, potret Adrian Ellis dan audio panggilan Daniel dalam Scene 40. |
| 5 | Foto lokasi Scene 46, video panggilan Noah Scene 46 dan 48, CCTV Daniel Scene 47, video selepas penyelamatan Scene 48, klip video Daniel Scene 49, foto kenangan/pertemuan Scene 50 serta tema ending. |

Fallback teks bagi panggilan dan petunjuk yang berkaitan kekal tersedia. Rujuk manifes [Chapter 3](CHAPTER_3_MEDIA_MANIFEST.md), [Chapter 4](CHAPTER_4_MEDIA_MANIFEST.md) dan [Chapter 5](CHAPTER_5_MEDIA_MANIFEST.md).

## Keputusan ujian

- Typecheck, lint dan build produksi lulus. Vite mengeluarkan amaran saiz bundle.
- Unit penuh lulus 1,792/1,792 dalam 110 fail. Semakan fokus Cipher dan checkpoint lewat lulus 12/12.
- Playthrough produksi V11 lulus dalam 7.9 minit daripada New Game hingga Scene 50, dengan sepuluh misi swap sebenar, reload dalam misi 1 dan 5, 100% recovery dan ending dibuka semula.
- Playthrough V10 melalui save keserasian lulus hingga ending.
- Semakan board lulus pada tujuh viewport termasuk telefon 360 × 800, 390 × 844, 412 × 915, tablet 768 × 1024 dan desktop 1440 × 900.
- Regresi penuh 261 kes mencatatkan kegagalan dan timeout. Playthrough V11 melebihi masa dalam suite gabungan, kemudian lulus secara berasingan.

## Keputusan keluaran

Skor kesiapan keluaran dianggarkan 76/100. Regresi penuh, cabang dialog yang belum disahkan, media yang belum tersedia, semakan audio dan playtest manusia masih terbuka. Deploy preview, deploy produksi dan monetization berada di luar kerja ini. Audit terdahulu sudah berada dalam main pada b2858776. Pembaikan selepas checkpoint itu masih dalam working tree.
## Susulan 8 Disember 2026

Booster dinyahaktifkan semasa swap dan cascade berjalan. Pause ketika swap membatalkan langkah yang belum dikomit. Resume membuka papan asal dan inventori yang sama, kemudian pemain boleh membuat swap semula. Empat ujian browser fokus lulus, termasuk pause dalam swap, komit swap biasa, reload selepas langkah dikomit dan technical restart. Dua percubaan awal gagal pada pencarian butang semasa animasi. Ujian akhir menjeda animasi swap secara deterministik dan menyemak atribut disabled pada butang.

Typecheck, lint dan build lulus. Ujian unit pada working tree semasa lulus 1,815/1,815 dalam 116 fail. Amaran saiz bundle kekal. Angka ini termasuk kerja sedia ada dalam repo. Audit ini belum mengulang playthrough penuh 50 scene atau suite Playwright penuh selepas pembaikan. Gangguan di fasa lain, VFX, booster animation, audio, migrasi dan audit setiap cabang masih belum selesai. Skor 76/100 kekal sebagai anggaran sementara.
