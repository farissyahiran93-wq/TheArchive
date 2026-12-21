# TheArchive V15.1 · Semakan calon keluaran halaman utama

**Status HOLD.** Projek Vercel the-archive, sasaran Production, asas Git 6a12f978. Metadata mengesahkan kesemua 10 pemboleh ubah. SUPABASE_SECRET_KEY berjenis Sensitive. Nilai dan padanan kunci itu dengan projek belum diuji. Tiada deployment atau perubahan storan.

## Semakan tempatan

- 16 ujian persediaan Vercel dan audit lulus. Dua ujian migrasi PGlite lulus menggunakan data simulasi.
- Dua binaan sepadan untuk 71 fail awam, 61 objek terlindung, graf modul dan kedua-dua manifest. Kesemua 919 input sepadan selepas simulasi checkout LF. Inventori mengandungi 69 kebergantungan.
- Audit calon lulus untuk 1,901 petikan semasa dan 73 petikan sejarah. Semakan turut menolak pendedahan identiti awal dalam runtime episod 3.
- Pemilik membenarkan penyelarasan inventori dan manifest. Git 6a12f978 menghasilkan 28 perbezaan dengan inventori lama. Kesemua 919 input Git sepadan selepas pemulihan akhir baris oleh preflight.
- Inventori rasmi dan graf tempatan dikemas kini. Keempat-empat kemas kini manifest dan SHA256 Production diterima Vercel untuk build seterusnya. Commit lama tidak sepadan lagi dengan pin baharu.
- Arahan penuh vercel.json lulus dalam salinan Windows terasing menggunakan Node 26, sijil sistem, semakan Google sebenar dan kunci pelayan simulasi. Audit awam lulus semula dengan 61 objek tempatan. Build Vercel Node 24 belum diuji semula. Salinan pakej lama di dist-ssr/before-home-6a12f978 bukan backup Supabase.
- Perbezaan di bawah membandingkan inventori baharu dengan versi terdahulu.

## Syarat sebelum keluaran

1. Sahkan backup production yang disulitkan untuk pangkalan data, Auth dan fail Storage serta keputusan ujian pemulihan dalam persekitaran terasing. Tiada titik pemulihan yang dapat disahkan melalui CLI. PITR tidak aktif.
2. Hanya selepas syarat pemilik dipenuhi, jalankan enam migrasi dan tambah empat bucket peribadi. Semak polisi akses dan keserasian save.
3. Ulang binaan dalam CI dengan inventori dan graf baharu. Selepas kelulusan penerbitan, sahkan objek baharu pada laluan hash berasingan, kekalkan objek lama dan sahkan kedua-dua pin. Uji halaman utama, pilihan Greyhaven, login dan pemulihan save dengan profil ujian berasingan.

- graph SHA256 `ede4f4196af64eac5e067b0d40fe8440e2f66f5684dc543f45f5b5f009ee9966`
- paidManifest SHA256 `db3f3b909e59aaedc7650542fcd4c6fcb6c6ad4c8a1788dd87a28a1bed3839c6`
- runtimeManifest SHA256 `edb5c17ba674d3482607443ff7dc0843c6aea44c7b146941c0c43e205d451677`

## protectedAssets berubah (7)

- paid-4-narrative
- paid-5-narrative
- runtime-1
- runtime-2
- runtime-3
- runtime-4
- runtime-5

## entries berubah (28)

- scripts/audit-public-soft-launch.mjs
- scripts/inventory-v151.mjs
- scripts/package-v151.mjs
- scripts/verify-v151.mjs
- src/Account.tsx
- src/App.tsx
- src/content/chapter4ScreenplayV13.ts
- src/content/chapter5ScreenplayV13.ts
- src/content/cipherV13.ts
- src/content/masterChapterMetadata.ts
- src/content/masterScene07.ts
- src/content/masterSceneV8.ts
- src/content/openingV8Script.ts
- src/game/chapter3.ts
- src/game/chapter3V13.test.ts
- src/game/chapterContentRegistry.ts
- src/game/masterScene07.test.ts
- src/game/masterScene07.ts
- src/game/openingV8.test.ts
- src/game/phoneHistory.ts
- src/game/sophieScene07Chat.ts
- src/platform/Library.tsx
- src/ui/Chapter3Chat.tsx
- src/ui/Chapter3Trace.tsx
- src/ui/MasterScene07Call.tsx
- src/ui/PhoneCallScreen.tsx
- src/ui/PhoneNotifications.tsx
- src/ui/SophiePrivacyConversation.tsx

## entries baharu (19)

- public/media/audio/scene07-r2/call-01.mp3
- public/media/audio/scene07-r2/call-02.mp3
- public/media/audio/scene07-r2/call-03.mp3
- public/media/audio/scene07-r2/call-04.mp3
- public/media/audio/scene07-r2/call-05.mp3
- public/media/audio/scene07-r2/call-06.mp3
- public/media/audio/scene07-r2/call-07.mp3
- public/media/audio/scene07-r2/call-08.mp3
- public/media/audio/scene07-r2/call-09.mp3
- public/media/audio/scene07-r2/call-10.mp3
- public/media/audio/scene07-r2/call-11.mp3
- scripts/v151-historical-fingerprints.json
- src/content/scene07R2.ts
- src/content/scene07R2Cues.json
- src/game/blueBoat.test.ts
- src/platform/ArchiveHome.tsx
- src/platform/home.css
- src/ui/BlueBoatCall.tsx
- src/ui/blue-boat.css
