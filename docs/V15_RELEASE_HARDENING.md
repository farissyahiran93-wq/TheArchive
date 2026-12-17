# TheArchive V14 dan V15 — 17 Disember 2026

## Ujian pemilik

Binaan gameplay peribadi sedia diuji pada komputer ini. Staging hosted dan keluaran komersial masih disekat. Tiada perubahan hosted, pembayaran sebenar, APK atau penerbitan.

1. Klik dua kali [Start-Owner-QA.cmd](../Start-Owner-QA.cmd) di akar projek. Biarkan terminal terbuka. Node, dist-ssr/owner-qa dan dist-ssr/qa-entries tempatan diperlukan. Jangan hos folder ini secara terbuka.
2. Buka http://127.0.0.1:4397 dalam pelayar. Salin kod Owner QA daripada terminal ke Open private QA. Kod ini untuk sesi tempatan sahaja.
3. Pilih Play From This Chapter untuk episod pilihan, kemudian CONTINUE GAME. Buka telefon dan Messages. Gunakan tab yang sama untuk menguji reload.
4. Menu QA Testing Mode di kanan bawah menyediakan Restart Current Chapter dan Exit QA Session. Ctrl+C di terminal menghentikan pelayan.

QA menggunakan simpanan berasingan tanpa pembayaran atau hak akses pemain. Pelayan menyemak kod, kuki sesi dan hash checkpoint. Login Google, profil dan Home TheArchive perlu diuji melalui aplikasi pemain di staging secara berasingan.

| Episod | Scene masuk | Bukti terdahulu | Ujian pelayar hingga tamat termasuk reload |
|---|---|---:|---|
| 1 | 01 selepas Sophie bertanya nama | 0 | Lulus hingga 10 |
| 2 | 11 | 5 | Lulus hingga 20 |
| 3 | 21 | 12 | Lulus hingga 30 |
| 4 | 31 | 21 | Lulus hingga 40 |
| 5 | 41 | 30 | Lulus hingga 50 |

[Hash dan rekod checkpoint](V15_QA_CHECKPOINT_HASHES.json) diperoleh melalui permainan Scene 01–50 tanpa suntikan state. Ujian menyambung konteks perbualan dan keputusan sebenar. Liputan ini belum merangkumi semua cabang atau penilaian mutu setiap rakaman. Semak panggilan 10/40, video 46/48/49, CCTV 47 dan bodycam 48. Terdapat 32 MP4 dalam src/assets/chapter5-v12. Sahkan integrasi akhir foto June 33, potret Adrian, waterfront Episod 3, luar fasiliti 46, dua foto penutup dan muzik akhir 50. Gambar yang telah dibekalkan belum semestinya dipaparkan dalam binaan.

Laporan isu — Episod __ / Scene __ / ID keputusan dan pilihan __ / langkah __ / dijangka __ / berlaku __ / peranti dan pelayar __ / selepas reload __ / masa klip atau tangkapan skrin __. Padam kod QA dan maklumat akaun sebelum berkongsi.

## Bukti teknikal

- Baseline dan akhir masing-masing 1,942/1,942 dalam 153 fail. Typecheck dan lint lulus. Tiga amaran diselesaikan melalui pengasingan komponen admin, pautan sokongan dan pembetulan inisialisasi. Binaan produksi peribadi, QA dan calon awam berjaya dikompil.
- Ujian migrasi PGlite lulus. Rekod pemain dan save sebelum V14 dikekalkan. Ujian meliputi ID kekal, pengasingan cerita dan akaun, konflik versi, peranan admin, MFA, audit, penolakan penghantaran dan pembatalan tanpa memadam save.
- Lima ujian pelayar platform lulus termasuk dua konteks pemain dan satu admin dengan RPC PostgreSQL tempatan. Google dan tuntutan MFA disimulasi. Carian ID, rujukan bayaran ujian, buka satu/semua episod, tarik balik, sejarah, penyegaran akses, pemulihan save, logout dan pertukaran akaun diuji. Perbandingan masa save kini menggunakan Date.parse bagi format zon waktu berbeza. Dua peranti dengan Google sebenar belum disahkan.
- Ujian QA turut mengesahkan penolakan tanpa kod, restart terasing dan keluar. Cubaan awal capture disekat oleh pendaftaran awan aktif. Binaan capture diulang dengan pendaftaran dimatikan. Kegagalan WAV pada pelayan QA diperbaiki termasuk sokongan range. Penapis permintaan admin dan serialisasi array integer dalam ujian tempatan dibetulkan sebelum ujian diulang.

## Sekatan keluaran

Audit awam gagal sebelum dan selepas perubahan. Ujian alat audit lulus 11/11. Daripada [254 modul asal](V15_MODULE_BASELINE.json), tujuh menerima kelulusan hash tepat untuk Account.tsx, account.css, backend/accountScope.ts, chapterAccess.ts, platform/Library.tsx, platform/library.css dan platform/stories.ts. Baki 247 perlu semakan. Sebanyak 373 entri inventori dan 13 artifak terjana belum dikelaskan. Angka ini tidak boleh dijumlahkan.

[Matriks semakan](V15_MODULE_REVIEW.json) merekodkan 92 modul aplikasi, 58 enjin bersama, 68 naratif atau metadata, 21 rujukan media, 8 rujukan episod kemudian, 4 pertindihan sumber dilindungi dan 3 modul maya. Tiada pakej pihak ketiga dalam 254 asal. Sembilan padanan literal panjang memerlukan semakan konteks termasuk dialog awal yang berkongsi frasa. Padanan sahaja belum membuktikan kebocoran atau keselamatan.

Episod 1 percuma selepas login. Binaan awam masih menggantikan enjin berbayar dengan stub. Pemeriksaan v15_delivery dan URL bertandatangan 60 saat hanya meliputi aliran perintis. Inventori penuh Episod 2–5, manifest diluluskan, runtime terlindung dan pengeluar bukti tamat yang dipercayai pelayan belum lengkap. Jangan gunakan save klien sebagai bukti. Asingkan sumber terhad, semak setiap hash dan chunk, uji penolakan permintaan langsung, save diubah, akses tamat dan revoke sebelum mengulang npm run audit:public. Kekalkan sekatan penerbitan sehingga audit lulus.

## Staging selepas kelulusan pemilik

1. Ambil sandaran pangkalan data termasuk identiti Auth, grants, polisi RLS, save, hak episod, rekod bayaran dan audit. Simpan konfigurasi Auth dan salinan objek Storage berasingan. Uji pemulihan dalam projek terasing dan catat kiraan serta ID sebelum migrasi.
2. Semak sejarah migrasi V12/V13. Pada salinan staging sahaja, jalankan 202612160001_v14_accounts.sql kemudian 202612160002_v15_story_platform.sql. Bandingkan ID dan save lama, fungsi dan grants termasuk RPC lama, RLS dan akses silang akaun. Uji akaun lama sebelum menutup akses anonim atau kaedah pendaftaran lama. Kekalkan login admin dengan MFA. Jika gagal, hentikan penulisan, simpan delta, pulihkan snapshot serta konfigurasi dan versi aplikasi sepadan, sahkan semula ID dan rekod sebelum membuka akses. Jangan gugurkan jadual sebagai rollback.
3. Semakan tetapan hosted pada 17 Disember menunjukkan Google dimatikan dan anonim aktif. Dalam Supabase Authentication → Providers → Google, salin callback projek. Dalam Google Cloud, tetapkan Branding, Audience, pengguna ujian dan skop openid, email, profile. Cipta OAuth Client jenis Web application. Tambah origin staging dan callback tepat seperti https://<project-ref>.supabase.co/auth/v1/callback. Masukkan Client ID dan secret hanya dalam penyedia Google Supabase dan aktifkan selepas kelulusan. Rujuk [Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google).
4. Tetapkan Site URL dan [senarai redirect](https://supabase.com/docs/guides/auth/redirect-urls) kepada origin aplikasi dengan / di hujung mengikut src/Account.tsx. Elakkan wildcard. Uji Google → profil → ID kekal → Home → Greyhaven → New Game. Tukar nama, reload, logout, login semula dan Continue pada peranti kedua. Semak konflik serentak, pertukaran akaun, akses tanpa login, admin MFA, transaksi ujian dan revoke tanpa kehilangan kemajuan.
5. Jika QA hosted diperlukan, asingkan projek QA, gunakan supabase/qa/v14_private.sql, tester dibenarkan sahaja, checkpoint sepadan hash serta VITE_QA_SUPABASE_URL dan VITE_QA_SUPABASE_ANON_KEY. Akses ini belum disediakan atau diuji hosted. Jangan terbitkan binaan pemilik bersama aplikasi pemain.
