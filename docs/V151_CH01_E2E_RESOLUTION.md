# Greyhaven V15.1 · Semakan regresi sebelum kunci naratif Chapter 01

## Kontrak dan enam kes

[Aliran asal](CHAPTER_1_CANONICAL_FLOW.md) menerangkan V10 dan V11. [Registry](../src/game/campaign.ts) masih menetapkan siling bab pertama pada 20%. Versi dialog sebenar bergantung pada status save. [Permulaan dan pemuatan](../src/game/store.ts), [migrasi sebelum Cipher](../src/game/v13Migration.ts), [Scene 04](../src/game/masterScene04.ts), [05](../src/game/masterScene05.ts), [06](../src/game/masterScene06.ts) dan [had recovery](../src/game/campaignRecovery.ts) menentukan tingkah laku semasa.

- New Game dan pembukaan lama yang layak menerima TA-V13-CAMPAIGN. Versi ini menggunakan keputusan Cipher, penghantaran Daniel’s Notes, Activity Timeline dan peralihan kepada Sophie. Tiada misi TRACE perlu diselesaikan untuk laluan ini. Pemain boleh membaca dokumen. Ujian membukanya dan memeriksa kandungan tanpa menambah syarat progression baharu.
- flow v11 pada save sahaja tidak bermakna dialog TRACE lama masih aktif. Ujian asal menunggu pilihan kedua selepas pembukaan. Snapshot menunjukkan butang Open Daniel’s Notes. Ujian V13 kini memeriksa tiga pilihan, Send, ketiadaan bukti sebelum penghantaran, kemunculan bukti dalam urutan betul, status selepas reload dan tiada resit misi palsu. Dua kes produksi meliputi New Game dan pembukaan V10 yang dimigrasi.
- Laluan sejarah hanya dijalankan pada pelayan Playwright loopback berasingan menggunakan mode compatibility-qa, build tanpa pintasan playtest. Fixture dicipta daripada New Game lama tanpa resit pencapaian. migrateCampaignRecovery menyediakan kaunter lama. Tiada fungsi migrasi atau logik produksi diubah.
- Menjalankan semua bab dalam build pembangunan menyimpan snapshot replay bagi setiap scene. Trace ujian panjang merekodkan klik Send yang sudah aktif menunggu melebihi 15 s. Untuk menguji naik taraf sebenar, selepas checkpoint lama menghasilkan chapter2Warning sendiri, salinan lengkap save sintetik dimuatkan ke konteks produksi tempatan yang baharu. Pemeriksaan memastikan resit, pilihan, bukti dan nilai recovery dipelihara. Semua langkah gameplay selepas pemulihan terus dijalankan. Kod game dan save pengguna tidak disentuh.

Setiap laluan sejarah kini mempunyai dua ujian bersiri. Selepas Chapter 2, Playwright menangkap storageState dengan IndexedDB dan masa semasa. Ujian kedua membuka semula keadaan yang sama dalam konteks baharu dan meneruskan hingga tamat. Setiap peringkat menggunakan had asal 15 minit. Dua kes tambahan menjadikan jumlah 317.

| Kes terdahulu | Semakan akhir |
|---|---|
| chapter1-release-continuity V10 | Lulus kedua-dua peringkat (3.4 dan 10.8 min). |
| chapter1-release-continuity V11 | Lulus kedua-dua peringkat (4.3 dan 13.2 min). |
| master-scene04 V10 | Kekalkan pilihan tangguh TRACE, semakan akses dan laluan sejarah. |
| v11-campaign | Misi sebenar, 0→10%, satu resit, fragmen dan semakan tiada butang kemenangan playtest. |
| public-chapter1-playthrough | Jalankan shell awam dengan identiti simulasi. Episode 01 selesai, episod berbayar tidak diminta, tiada entitlement baharu. |
| blue-boat · empat MP3 | Lihat siasatan di bawah. |

## Blue Boat

Kegagalan asal ialah deadline keseluruhan 150,000 ms tamat pada blue-boat.spec.ts baris 107 lama, di dalam reply(1) selepas “Did he sound scared?”. Snapshot menunjukkan “I think he was frightened, Soph.” sudah dipilih, Send wujud dan tidak disabled. Log menunjukkan Playwright sedang menunggu kestabilan ketika baki masa habis. Ujian telah pun melepasi empat klip, sari kata, pilihan panggilan, CALL ENDED, penutup Sophie dan peralihan ke pagi berikutnya. Ia bukan kegagalan mencari butang semasa playback.

Dua ulangan sebelum perubahan dengan trace aktif masing-masing mengambil 32.5 s. Semua lapan klik Send setiap ulangan selesai dalam 17–33 ms. Klik keenam, yang sepadan dengan kegagalan asal, mengambil 17 dan 30 ms. Pada 19 Disember 2026, sophie.png ditulis pada 16:30:26. Log Windows Kernel-Power merekodkan Modern Standby akibat penutup komputer (506 pada 16:30:27, 507 pada 16:32:32). error-context.md ditulis pada 16:32:32 dan timeout New Game V11 pada 16:32:33. Jeda sistem 125 s ditambah masa biasa sekitar 32 s melebihi had 150 s. Kegagalan tidak berulang ketika komputer aktif. Standby tidak dipaksa.

[Ujian Blue Boat](../tests/e2e/blue-boat.spec.ts) mengekalkan had 150 s, klik biasa dan semua ujian masa. Setiap langkah memilih dan menghantar kini memeriksa pilihan kelihatan, Send disabled sebelum pemilihan, aria-pressed selepas pemilihan, serta Send kelihatan dan aktif. Semasa audio dimainkan, Send tidak muncul. Ujian mengesahkan currentTime, cue terakhir, pelepasan elemen audio, tiga pilihan selepas dua klip pertama, ketawa, jeda 3/4/5 saat, laluan gagal audio dan reload. Jika berulang, simpan trace termasuk penggunaan masa sebelum klik keenam.

## Dua puluh kes yang dilangkau dahulu

| Spec | Bilangan | Keadaan dan keputusan untuk release |
|---|---:|---|
| v12-checkpoint-capture | 2 | V12_LONG_CHECKPOINT. Diagnostik penghasilan snapshot V10 dan V11 lama. Boleh dikecualikan daripada ujian rutin jika tiada keperluan menjana fixture baharu. Bukan bukti migrasi semua save. |
| v12-long-chapter3 | 1 | V12_LONG_CHECKPOINT. Sambung salinan terkawal V10. Wajar dijalankan berasingan sebelum menjamin sokongan untuk checkpoint sejarah tersebut. |
| v12-long-checkpoint-resume | 1 | V12_LONG_CHECKPOINT. Memeriksa kesinambungan checkpoint tulen dan hash sumber. Pengecualian bersyarat sama seperti di atas. |
| v12-live-auth-rate | 1 | V12_LIVE_TEST. Had kadar refresh sesi anonim. Untuk release Google semasa, pastikan perlindungan refresh diuji pada penyedia yang disokong. |
| v12-live-chapter1 | 1 | V12_LIVE_TEST. Save dan resume Supabase sebenar. Perlu bukti staging setara sebelum mengesahkan cloud save produksi. |
| v12-live-diagnostic | 1 | V12_LIVE_TEST. Diagnostik pendaftaran dan jam dipercepat. Boleh dikecualikan daripada CI biasa. Perlu jika masalah pendaftaran berlaku. |
| v12-live-existing-save | 1 | V12_LIVE_TEST. Pautan save V11 kepada akaun tanpa tulis ganti. Perlukan akaun QA kosong dan salinan terkawal jika migrasi disokong. Jangan gunakan akaun sebenar. |
| v13-large-save | 2 | V13_SAVE_STRESS dan V13_SAVE_INTERRUPT. Kedua-duanya dijalankan. Pemulihan draft, Send, bukti dan gangguan transaksi lulus. |
| v14-google | 3 | Dahulu bergantung pada nama direktori. Kini diuji pada shell awam, gate 360/1280 dan RPC profil hilang. Wajib. |
| v15-local-sync | 1 | Simulasi OAuth, restore di pelayar kedua dan semakan admin. Wajib. Lulus selepas konfigurasi sync diaktifkan pada pelayan QA setempat dengan endpoint .invalid dan PGlite. |
| v15-platform | 2 | Navigasi, callback dan session gate di 360/1280. Wajib. |
| v151-runtime | 4 | Semakan akses resume terlindung 2, 3, 4, 5. Mod lalai menguji akses dan sekatan, bukan playthrough penuh V151_FULL. Wajib untuk sempadan berbayar. |

**Penilaian release.** Lapan diagnostik lama atau live tidak sesuai diaktifkan pada akaun pengguna. Ujian simulasi tidak mengesahkan Google, Supabase, domain baharu atau peranti kedua secara live. Lulus regresi tempatan tidak memberi kelulusan automatik untuk deployment.

## Keputusan

Ujian berfokus meliputi keenam-enam kes asal dan lulus selepas pembetulan. Ujian kesinambungan lulus 4/4, Cipher 2/2 dan awam 18/18. Typecheck, lint, build dan 1,961 ujian unit lulus.

**Larian penuh akhir mengambil 1.2 jam. Daripada 317 kes, 309 lulus, 0 gagal dan 8 dilangkau (exit 0).** Masa dalam jadual merujuk kepada ujian berfokus. Dua belas daripada 20 kes yang dahulunya dilangkau kini lulus. Untuk mengulang larian ini dengan build admin QA yang sama, jalankan dalam PowerShell dari akar projek.

```powershell
$env:PLAYWRIGHT_PORT='4650'
$env:V13_SAVE_STRESS='1'
$env:V13_SAVE_INTERRUPT='1'
$env:PLAYWRIGHT_ADMIN_DIR='dist-ssr/151-admin'
npm run test:e2e -- --workers=3 --reporter=list --output=dist-ssr/lock-recheck
```

Larian awal lock-all mengesan sync tidak diaktifkan dan dua nama ujian lama yang berubah semasa larian. Keputusan akhir menggunakan pengumpulan baharu dalam lock-final.log dan semakan berasingan dalam lock-continuity.log.

- Log tempatan dalam dist-ssr termasuk lock-all.log, lock-six.log, lock-upgrade.log, lock-public-final.log, lock-blue.log, lock-cipher.log dan lock-unit.log. lock-six ialah percubaan awal sebelum pembetulan sambungan sejarah. Trace asal kegagalan terdahulu dirujuk setakat log dan snapshot polish-e2e. Trace Playwright baharu berada dalam lock-blue.
- Tiada rakaman Scene 07 baharu diintegrasikan. Tiada perubahan pada Scene 10 atau Chapter 02–05. Tiada APK, commit, push atau deploy.
