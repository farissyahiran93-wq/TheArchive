# V15.1 · Chapter 01 — The First Trace
## Keputusan untuk pemilik

Tangguhkan penerimaan naratif penuh. Scene 07 masih mengulangi misteri walaupun pemain memilih semua respons paling neutral. Simpan versi audio semasa sehingga pemilik meluluskan perubahan. Tiada suntingan runtime, media, save atau penerbitan dibuat dalam audit ini.

[Transkrip lengkap, WAV, sari kata bertanda masa, pilihan dan chat](V151_CH01_SCENE07_TRANSCRIPT.md)

11 WAV berdurasi keseluruhan 188.996 saat tanpa masa pemain menjawab. Kesemua 98 cue tersusun, tiada pertindihan, dan berada dalam durasi klip. Cantuman teks setiap set cue sepadan tepat dengan transkripsi permainan. 10 set suara dan 3 set chat memberi 39 pilihan A/B/C, diikuti pilihan tunggal tambahan jika penerimaan fail ditangguhkan. Ketepatan fonetik dan penyegerakan mengikut pendengaran masih perlu disahkan. Ujian masa sahaja tidak membuktikannya.

## Semakan laluan aktif Scene 01–09

| Scene | Dapatan dan cadangan |
|---|---|
| 01 | Satu pendedahan utama. Selepas nama, “I wasn't even sure anyone would answer this number.” mendahului C01-C “How did you get my number?” dan respons “I found it in a file.” C05-B bertanya kaitan kehilangan dengan nombor. Selepas C05, Sophie menemui nombor dalam salinan kenalan. C06-B menyemak digit dan selepas C06 entri tanpa nama bertanda bintang diperkenalkan. C08-B menyebut fail sahaja. Untuk mengelakkan soalan awal berulang, tukar ayat selepas nama kepada “I nearly talked myself out of sending that first message.” C01-C boleh menjadi “Is this about someone I know?” dan respons “Maybe. Let me explain.” Kekalkan C05–06 dan jemputan C09. |
| 02 | Lucas bertanya “Soph, is this the starred number you found?” Sophie menjawab “Yeah, in Daniel's contacts. I asked if they'd met him.” Kemudian Eli beralih kepada kerja. Kekalkan sementara klip 01 dan 05 menyebut Lucas. |
| 03 | Tiada ulang kaji nombor dalam perbualan peribadi aktif. Kekalkan. |
| 04 | Cipher menyebut hubungan Sophie dengan pemain sahaja. Pertanyaan Sophie kepada Eli mengenai nombor berbintang dikawal oleh v5 dan bukan v9. Jangan jadikannya dialog semasa. |
| 05 | cipherV13Notes memfokuskan nota. “Does any of this explain my number?” dalam campaignRecoveryDialogue.ts milik laluan terdahulu. |
| 06 | cipherV13Timeline memfokuskan jurang aktiviti. “Sophie found my number in an export” ialah pilihan masterScene06.ts terdahulu. Jangan ubah sejarah save. |
| 07 | Enam klip wajib menyebut nombor atau tanda bintang secara langsung. Chat semasa tidak mengulangi nombor. Fail, bukti dan privasi perlu dikekalkan. |
| 08 | Selepas relay Sophie kepada Maya, “Sophie said you were looking into the contact export.” Jika tiada resit, Maya menyebut perbualan lama sahaja. Pilihan perbandingan eksport tidak membuktikan kaitan. Tiada recap nombor. |
| 09 | “But there's a number on it” merujuk kod GH-DSC-03-A. Perbandingan pilihan “Compare with the starred contact export” ialah analisis bukti. Jika perlu, tukar “number” kepada “reference code” dalam chat untuk mengelakkan kekeliruan. |

Semakan statik berpandukan masterSceneV7/V8, scene01V7Data, openingV8Script, cipherV13, mayaConversationV3, masterSceneAssessments dan syarat runner masterScene04–09. Ia tidak meliputi setiap kombinasi save sejarah. Laluan produksi Chapter 01 yang diuji sebelum audit lulus termasuk muat semula. Ujian itu menggunakan fallback sari kata Scene 10.

## Scene 07 · Cadangan baris demi baris

Semua masa relatif kepada fail asal. Sebarang perubahan suara memerlukan kelulusan pemilik serta penjajaran semula cue dan transkrip. Jangan paparkan teks baharu semasa audio lama dimainkan. Kekalkan nombor klip, giliran dan ID pilihan.

| Klip dan cue | Isu | Cadangan bahasa Inggeris |
|---|---|---|
| 01.03–08 | Mengulangi bintang dan perbincangan Lucas sebelum penemuan | Selepas “Have you got a minute?” gunakan “I went back to Daniel’s contact export. I missed something.” |
| 02.01–08 | Mengulang konflik dan sebab nombor berada di situ | “I kept thinking about what Lucas said. So this time I opened the entry instead of just looking at the list.” |
| 03.01 dan 03.06 | Pengenalan Remarks perlu dikekalkan. Inilah tempat paling sesuai untuk satu rujukan bintang. | “There’s a field called Remarks. You only see it when you open an entry. Most of them are blank. The starred one isn’t.” |
| 04 | Kerosakan ialah bukti baharu | Kekalkan huruf, ruang kosong, simbol dan ketidakpastian. |
| 05.01–08 | Ulangan paling ketara. Padanan digit, bintang, Lucas dan hubungan dengan remark. | “I checked. It’s the same entry. I can see the remark beside it, but I can’t tell what it was meant to say.” Kekalkan padanan digit dalam bukti peribadi. Jika padanan perlu disebut dalam audio, gunakan “The digits match. It’s the remark I can’t read.” |
| 06–07 | Asal fail tidak pasti dan memori peribadi Daniel | Kekalkan. Jangan jadikan tabiat Daniel bukti bahawa dia menulis remark. |
| 08.02–04 | Permohonan maaf boleh berdiri sendiri | Ganti ayat bermula “When I first found your number” dengan “I was hoping you’d seen Daniel.” Kekalkan permohonan maaf selepasnya. |
| 09.05–06 | Nombor milik orang lain | Kekalkan sebab privasi. |
| 10.04–06 | Bintang diulang ketika menawarkan salinan | “You could look at the entry yourself and see what the file actually shows.” Kekalkan pilihan menerima, metadata dan tangguh. |
| 11 | Penutup mengulang privasi tetapi mengesahkan keputusan pemain | Kekalkan folder kertas, komitmen privasi dan penutup. |

**Pilihan dan chat yang boleh dipertimbangkan tanpa merakam semula**

- 05A “Finding my number there again must feel unsettling.” → “You sound tired, Soph. We can take a minute.”
- 05C “Please keep the number masked if you show anyone the entry.” → “Please keep my details masked if you show this to anyone.” 05B kekal sebagai jambatan ke asal fail.
- 07B dan 07C kini kedua-duanya menafikan kepastian pengarang. Cadangan 07B ialah “I can picture you rolling your eyes at him.”
- Selepas panggilan, “Look under Remarks.” mencukupi. Untuk mengekalkan slot mesej, ganti “There are a few letters left.” dan “The rest is unreadable.” dengan “I’ve been staring at it for ages.” dan “Maybe fresh eyes will help.” Kekalkan jaminan privasi dan fail.
- 01B, 02B, 03A–C, 04B, 08B, 09B–C dan 10A–C merujuk fail, entri, medan atau perlindungan data secara tidak langsung. Tiada satu pun perlu mendedahkan nombor semula. 10C kekal menunggu Send. Kekalkan chat memasak dan kedua-dua relay. Jangan kongsi fail dengan kumpulan.
- Paparan entri bertopeng berakhir 09, tanda bintang, Remarks rosak, penilaian star-visible dan TA-EX-STARRED-ENTRY ialah bukti. Kekalkan status asal tidak disahkan.

**Scene 10 dikunci.** Klip ch01_s10_sophie_call_04.mp3 mengandungi “Do not contact this number.” dan “But I already did.” Terdapat dialog di antaranya dan selepasnya termasuk “What have I done?” Kekalkan keseluruhan rakaman serta sari kata asal. Kekalkan 20% recovery, semua rujukan media, resit, checkpoint dan ID save.

## Siasatan 13 kegagalan Playwright

Asas audit ialah dist-ssr/blueboat-e2e.log dan snapshot error-context.md dalam blueboat-e2e-results. Larian asal mencatat 279 lulus, 13 gagal, 20 dilangkau. Nombor berikut mengikut log asal. Ini diagnosis kegagalan pertama setiap kes. Ia tidak menjamin semua langkah selebihnya lulus.

| # | Spec dan kes | Klasifikasi | Bukti dan tindakan |
|---|---|---|---|
| 1 | chapter1-release-continuity:33 V10 | Jangkaan ujian lapuk | Snapshot menunjukkan Cipher V13. Semak versi sebenar selepas migrasi sebelum memilih jangkaan. |
| 2 | chapter1-release-continuity:33 V11 | Jangkaan ujian lapuk | New Game membuka Cipher V13. Asingkan fixture V11 daripada New Game semasa. |
| 3 | master-scene04:23 V10 | Jangkaan ujian lapuk | Ujian berhenti pada sapaan sebelum penangguhan TRACE. Sahkan migrasi dan uji semula penangguhan. |
| 4 | public-chapter-boundary:8 media | Persekitaran | Build biasa mengembalikan hash sebenar ch02_s12_noah_failed_coffee.png. Build public-soft-launch lulus. Jangan edarkan build biasa sebagai awam. |
| 5 | public-chapter-boundary:23 menu | Persekitaran | CHAPTERS & SCENES tiada pada menu peranti. Laluan akaun awam menguji kunci episod dan lulus. |
| 6 | public-chapter-boundary:45 primary | Persekitaran | Teks later-chapter progress tidak muncul. Ujian akaun mengesahkan primary kekal sama. |
| 7 | public-chapter-boundary:65 journal mampat | Persekitaran | Save needs attention tidak muncul. Laluan awam mengesahkan journal kekal sama. |
| 8 | public-chapter-boundary:77 Scene 10 sejarah | Persekitaran | Teks historical investigation tiada. Laluan awam mengesahkan primary asal kekal sama. |
| 9 | public-chapter-boundary:97 Bulletin | Persekitaran | Tajuk amaran tiada. Laluan awam mengesahkan journal lama kekal sama. |
| 10 | public-chapter1-playthrough:27 | Jangkaan ujian lapuk | Laluan lama menjangka sapaan sebelum V13. Gunakan fixture awam dan semak sapaan mengikut versi. |
| 11 | v11-campaign:7 | Jangkaan ujian lapuk | Kegagalan pada sapaan yang sama sebelum misi pertama. Kekalkan semakan misi sebenar. |
| 12 | version-history-conversation:56 320px | Persekitaran, sementara | Selepas 150 s telefon terkunci semasa menunggu “I want to understand the index first.” Lulus berasingan dalam 1.7 min. |
| 13 | version-history-conversation:56 430px | Persekitaran, sementara | Keadaan sama semasa menunggu “The update label caught my attention.” Lulus berasingan dalam 1.7 min. |

**Pembetulan ujian untuk semakan**

1. Dalam chapter1-v8-opening.ts:105, lima snapshot memaparkan “You're the one Sophie's been talking to, right?” daripada cipherV13Introduction. Ujian menjangka “You're the person Sophie contacted, aren't you?” Sahkan versi yang sepatutnya melalui fixture dan state sebelum membuat assertion tepat. Jangan longgarkan kepada sebarang teks. Jika kontrak migrasi memerlukan V10/V11 kekal, siasat pemilihan laluan sebagai kemungkinan kecacatan gameplay. Lima kes ini belum diuji semula dengan jangkaan baharu. Tiada perubahan bab seterusnya.
2. playwright.config.ts membina sasaran biasa secara lalai. public-chapter-boundary.spec.ts:2 memilih accountShell melalui substring public-soft-launch dalam PLAYWRIGHT_RELEASE_DIR. Eksperimen kawalan dengan build awam sama di dist-ssr/accept01 memberikan 2/7. Salinan di dist-ssr/public-soft-launch-accept01 memberikan 7/7 termasuk enam kes asal. Ganti heuristik nama folder dengan sasaran ujian eksplisit dan semak shell sebelum seed. Kekalkan perbandingan data sebenar. Laluan akaun menguji pemeliharaan data, bukan paparan amaran lama. Log tempatan accept01-public.log dan accept01-correct.log.
3. Dua kes Version History lulus dengan satu worker tanpa mengubah timeout atau skrip. Simpan trace jika berulang, ukur sela selepas reload, unlock, pemulihan draft dan Send. Jangan auto-unlock tanpa mengesahkan keadaan yang dijangka. Belum diketahui sama ada beban selari, jam simulasi atau kunci aplikasi menyebabkan timeout. Log accept01-history.log.

Tiada regresi naratif atau kecacatan gameplay yang disahkan oleh 13 kegagalan ini. Ulangan dalam audio Scene 07 ialah isu editorial berasingan. Tiada larian penuh baharu bagi kesemua spec dalam audit ini.

## Domain dan save

Vercel mengesahkan thearchivegame.space dan www.thearchivegame.space, dengan 308 ke www. Alias www menunjuk kepada deployment READY dpl_GAP1n4xjx7LQzvGR7hktx58UnPzS. Status READY tidak membuktikan versi kerja tempatan diterbitkan. RAV menyekat percubaan Chrome di domain akar sebelum game dibuka. Semakan web luaran tidak dapat membuka dua alamat. Perlindungan tidak diubah.

Penerimaan live masih memerlukan domain yang boleh dicapai, New Game dalam profil ujian, Send, tutup dan buka semula pada origin sama, Continue dan semakan checkpoint. Untuk sync awan, sahkan akaun yang sama boleh memulihkan checkpoint dalam profil bersih kedua. Jangan anggap IndexedDB domain lama berpindah sendiri. Kekalkan save lama sehingga pemulihan disahkan. Ujian akaun tempatan menggunakan fixture dan tidak membuktikan sync produksi.
