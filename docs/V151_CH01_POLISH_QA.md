# V15.1 · Chapter 01 — laporan semakan pemilik

## Domain dan perlindungan save

| Semakan | Bukti dan had |
|---|---|
| www.thearchivegame.space | Profil Chrome sementara mendapat halaman “RAV Endpoint Protection – Website Blocked” untuk alamat HTTPS www sebelum login. Tiada pintasan, akaun produksi, tulisan save live atau data domain lama digunakan. Punca klasifikasi RAV belum disahkan. |
| Login dan permainan simulasi | Build public-soft-launch tempatan, OAuth simulasi, PGlite sementara dan profil Chrome baharu. Pemain membuka Messages → Sophie, menghantar nama Alex dan pilihan Ms. semasa Scene 01. Ujian menunggu mesej Ms. masuk ke game_saves dalam pangkalan data simulasi. |
| Tutup Chrome, buka semula | Profil ujian menggunakan launchPersistentContext. context.close menutup proses Chrome bagi profil itu. Selepas pelancaran baharu menggunakan direktori sama, Continue Investigation → Continue Game membawa pemain ke pilihan “Sure. What's going on?” Mesej Ms. muncul sekali sahaja. |
| Pemulihan profil kedua | Konteks bersih lain pada mesin sama, identiti ujian sama, Restore cloud save. Pilihan sama dan satu Ms. disahkan. Tiada ralat pangkalan data dalam simulasi. Ini tidak mengesahkan sesi Google sebenar, domain produksi, pertukaran domain atau peranti fizikal kedua. |
| Baki semakan live | Kekalkan pending sehingga laluan diluluskan oleh perlindungan peranti dan akaun QA kosong tersedia. Ulang ujian dengan profil sementara di www dan peranti kedua. Hentikan jika ada konflik save. Jangan gunakan akaun utama, padam storan lama, pilih overwrite atau ubah tetapan keselamatan. |

Log simulasi tempatan di dist-ssr/polish-restart.log. Skrip diagnostik sementara di dist-ssr/polish-restart.mjs menggunakan salinan helper withPlatform untuk membuka semula sesi. Origin ujian 127.0.0.1 sahaja.

## Rakaman dan perlindungan naratif

[Skrip lengkap](V151_CH01_S07_POLISH.md) · [Pakej rakaman](V151_CH01_S07_RECORDING_PACK.zip)

- Anggaran 159.69 s, berbanding 188.996 s asal. Masa baharu hanya untuk produksi suara. Arahan dan dialog diasingkan supaya arahan tidak dibaca. Semak semula semua cue baharu selepas take diterima.
- Semakan penjana memastikan 11 ID, 30 pilihan dalam panggilan, tiada pilihan ke-11, cantuman subtitle yang sama dengan setiap baris dan satu “starred” dalam klip 03 sahaja. Pilihan chat dan jawapan ada dalam dokumen. A/B/C panggilan bertemu pada klip yang sama. 10C menangguh salinan sehingga Send.
- Tiada perubahan runtime atau fail audio. Pemain masih menerima dialog dan media semasa. Scene 10 serta cliffhanger asal kekal sepenuhnya. Tiada perubahan kepada bukti, checkpoint, ID, had 20% atau kandungan Chapter 02–05.
- Selepas rakaman diterima, semak peralihan 03→04, 05→06 dan 07→08 khususnya untuk kelantangan, prosodi, masa subtitle dan respons. Uji semua cabang termasuk tangguh, kehilangan audio dan sambung semula sebelum memasukkan versi ini ke produksi.

## Ujian

Typecheck, lint dan build tempatan lulus. Semua 1,961 ujian unit dalam 156 fail lulus. Ujian V13 melalui Episode 01 dengan panggilan sebenar, fallback sari kata Scene 10, dokumen Cipher, migrasi dan lima ujian Scene 07 lulus dengan media semasa.

**Perubahan ujian** Dalam tests/e2e/chapter1-v8-opening.ts, lima kes berkongsi satu semakan. Pembukaan Cipher yang belum bermula mesti memaparkan “You're the one Sophie's been talking to, right?” tepat sekali dan sifar sapaan lama. Semakan misi, privasi, penghantaran, kawalan akses dan persistence dikekalkan.

**Keputusan penuh** 314 kes · 275 lulus, 19 gagal, 20 dilangkau. Daripada 19 kegagalan asal, 13 lulus apabila diuji semula dalam keadaan yang dinyatakan di bawah. Enam masih belum selesai. Suite penuh belum hijau. Kedua-dua kes Version History 320px dan 430px lulus dalam larian penuh ini.

| Kes | Diagnosis | Keputusan susulan |
|---|---|---|
| chapter1-release-continuity · V10 dan V11 | V10 melepasi sapaan. V11 terhenti pada NEW GAME dalam larian pertama. Ujian semula V11 melepasi sapaan. Kedua-duanya kemudian mencari pilihan seterusnya di chapter1-trace-v9.ts:42 walaupun dokumen Daniel’s Notes perlu dibuka. | Dua senario lama masih gagal. |
| master-scene04 · V10 dan public-chapter1-playthrough · V11 | Helper sama menjangka keputusan TRACE lama selepas balasan pertama. Snapshot menunjukkan Open Daniel’s Notes. | Dua senario lama masih gagal. |
| v11-campaign | Gelung sepuluh pilihan menunggu pilihan kedua apabila fail nota dipaparkan. | Satu senario lama masih gagal. |
| public-chapter-boundary · enam kes | Runner generik membina sasaran biasa. Hash aset terhad boleh dipadankan dalam build itu. Lima senario menu dan save menggunakan shell yang tidak sepadan kerana pemilihan dibuat melalui nama PLAYWRIGHT_RELEASE_DIR. | 7/7 lulus apabila dijalankan pada build public-soft-launch sedia ada. Jangan edarkan build biasa sebagai awam. |
| phone-settings, phone-polish ×3, progressive-recovery, scene-message-markers dan scene-v7-dialogue-corrections | Gangguan jam sistem dan timeout termasuk pelancaran Chrome. Dua kes direkodkan 3 jam dan satu 28.1 min. Punca perubahan jam tidak diketahui. | Enam lulus bersama. phone-polish:19 gagal menunggu Unlock phone selepas 5 s, kemudian lulus secara berasingan. Tiada timeout atau assertion dilonggarkan. |
| blue-boat.spec.ts | Had ujian 150 s dicapai ketika Playwright menunggu butang Send yang sudah ditemui menjadi stabil. Punca asas belum disahkan. | Masih gagal dalam larian ini. Tiada perubahan pada bab kemudian. |


**Cadangan semakan susulan** Pisahkan fixture sejarah yang benar-benar mempunyai checkpoint TRACE daripada New Game V13. Untuk V13, uji pembukaan nota dan timeline serta resit TA-V13-S06-CONVERSATION-COMPLETE. Kekalkan ujian misi asal pada fixture sejarah jika laluan itu disokong. Jangan beri completion palsu atau luluskan ujian dengan melangkau langkah. Pilih sasaran awam secara eksplisit dan laksanakan ujian sempadan sebelum sebarang release.

**Log tempatan** dist-ssr/polish-e2e.log, polish-v11.log, polish-public.log, polish-retry.log, polish-phone.log, polish-unit.log dan polish-build.log. Larian penuh menggunakan dua worker. Larian semula menggunakan satu. Tiada deployment, APK, commit atau push.
