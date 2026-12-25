# Apartment 307 in The Archive

Owner decision, 25 December 2026: Apartment 307 joins The Archive as a full story ("way A"): one Google account and Player ID, cloud saves, and the same payment queue. Chapter 1 is free; chapters 2–5 are paid like Greyhaven. Staff (active admin or owner, MFA-verified) play every chapter of both stories without locks, for testing. Apartment 307's code is copied into this repository by a script; the Apartment308 project stays the source. Voice licences are undecided: Apartment 307's calls were generated on ElevenLabs' free plan, so paid chapters must not go on sale until they are regenerated on a paid plan.

## Phases

| Phase | Scope | Status |
|---|---|---|
| 1 · Platform | Firebase delivery for additional-story packages and media, chapter access rules, staff testing access, per-story access in the account, purchase dialog for any story, admin profile per story | Branch `apartment307-platform` (on top of `admin-payments-dashboard`) |
| 2 · Adapter | Copy script from Apartment308; Apartment 307 engine mounted through the adapter; chapters built as data packages; saves through `storyService`; media through `media()`; release-audit allowlist | Branch `apartment307-platform`. Needs the Apartment308 host seams (below) on the owner's PC before the next sync |
| 3 · Release | Upload of the packages and media (Firebase Storage + `stories/apartment307` documents), Apartment 307 cover as a reviewed public asset, end-to-end test, staged launch as `testing` (staff only), then `published` | Not started |

## Platform rules (phase 1)

- **Players, additional stories:** a chapter opens when it is released and free or purchased, and, for chapter n > 1, the player's own saved progress (`users/<uid>/progress/<story>`) is past chapter n-1 or at its last scene (`stories/<id>.scenes[n-1]`). No staff verification is needed. Greyhaven keeps its existing staff-verified completion rule.
- **Staff:** `principal` gives `admin`/`owner` only with an active `adminUsers` record matching the token claim, and `identity` requires MFA for staff tokens. Staff open every chapter of `published` or `testing` stories without purchase, release or progress, may save there, and see `testing` stories in their catalog. A role claim without an active staff record is a player.
- **Objects:** in the private bucket under `stories/<id>/<version>/episodes/<n>/<sha256>.json` (one data package per chapter) and `stories/<id>/<version>/media/<sha256>.<ext>` (jpg, png, webp, mp3, mp4). Each chapter document `stories/<id>/episodes/<n>` holds `version`, `sha256` and a `media` map of `name → {sha256, ext}`. Shared media (avatars, icons, sounds) belongs to chapter 1.
- **Delivery:** `/api/protected-content` with `asset: 'story-package'` or `'story-media'` plus `version` (and `name` for media). The server checks identity and chapter access before signing a 120-second URL; the client checks the URL path and the SHA-256 of the bytes.
- **Account:** `v16_account.access` maps each listed story to the episodes this account opens; Greyhaven's `chapters` is unchanged for players and 1–5 for staff.

## Adapter contract

`Adapter(context) → {mount(host) → unmount}` with `story`, `playerId`, `saves` (cloud saves), `load(episode)` (data package), `media(episode, name)` (verified Blob; the adapter owns object URLs), `access` (episodes open now) and `requestAccess(episode)` (opens the platform purchase dialog). Before asking for chapter n > 1 the adapter saves progress at the last scene of chapter n-1. Packages are data only; adapters are compiled into the reviewed bundle.

Tests: `src/backend/firebaseStories.test.js` (access, media, delivery, staff saves, account); emulator additions in `scripts/v17-emulator.mjs`.

## Phase 2: how the game is built in

**1. Copy (`node scripts/sync-apartment307.mjs "D:\Web app\Apartment308"`).** Copies Apartment308's `src` into `src/stories/apartment307/app`, without `main.tsx`, tests and `narrative/chapters/**`. Line endings become LF. Rewrites on the way: the stylesheet targets the shadow root (`:host`, `.apt-root`) and fills the story frame instead of the window; `media/manifest.ts` starts with no media entries; `narrative/ending.ts` starts with an empty `ENDING_TEXT` and without the route and moment tables; `narrative/index.ts` is generated with the chapter titles only and `SCENES: []`. `SOURCE.json` records the source hashes (`files`) and the hashes of what was written (`copies`). Do not edit the copy: change Apartment308 and run the script again.

**2. Packages (`node scripts/package-apartment307.mjs "D:\Web app\Apartment308" --out <folder>`).** Builds one data package per chapter: the chapter definition (scenes, without the `forbidden` content checks), its media entries (descriptions, transcripts), the list of media files it needs and, for chapter 5, the ending text. Media files are named by SHA-256. Writes `release.json` (for the phase 3 upload) and `src/stories/apartment307/manifest.generated.ts` (status `testing`, chapter 1 free, each chapter pinned by SHA-256). Current version `a-9d9eebbe1067`: 5 chapters × 10 scenes, 148 media files (26 MB), 637 KB of packages.

**3. Running.** `adapter.tsx` mounts the game in a shadow root below a 40 px Library bar. `session.ts`:
- reads the cloud save (`storyService`), restores it into in-memory storage and loads every chapter it needs (also the next one when its end card was already dismissed), fetching each chapter's media as verified Blobs (object URLs, revoked on close);
- when a chapter it needs is locked, shows "Chapter n is locked" with Unlock (the platform purchase dialog) and Check again;
- at "Continue" on an end card, saves the position at the last scene of that chapter, then loads the next chapter or opens the purchase dialog;
- writes the save to the cloud 8 s after the last change and when the page is hidden; a failed write is retried at the next one;
- keeps settings (speed, sound, text size) on the device, per Player ID.

**4. Release audit.** The lazy Apartment chunk may contain only `adapter.tsx`, `chapters.ts`, `session.ts`, `manifest.generated.ts` and the files listed in `SOURCE.json.copies`, byte for byte (line endings aside); `narrative/chapters/**` never. Tests: `src/stories/apartment307/release.test.js`.

**Apartment308 host seams (owner approval needed before they go to the PC):** `src/platform.ts` (storage, media URL and chapter-gate hooks; defaults keep the standalone game unchanged), `state/save.ts` and `media/callLog.ts` (storage through the hook), `media/registry.ts` (paths through the media hook; `indexCalls()` for chapters loaded later), `App.tsx` (asks the gate before leaving an end card), `narrative/ending.ts` (ending text in one `ENDING_TEXT` block), `tests/platform.test.ts`. No story text, routes or engine rules change. The copy in this branch was made from the cloud copy with these seams; the next sync from the PC must happen after they are installed there.

**Known gaps before launch:** the cover is a placeholder (`/images/investigation-room-poster.jpg`) and the description was drafted by Claude: both need the owner. The character list (names, roles) stays in the public chunk, as in the standalone game. Ryan's two video calls are in a format some phones can't play (fix prepared on the Apartment side). Paid chapters stay unsold until the voices are licensed.

Tests: `src/stories/apartment307/session.test.ts` (manifest, chapter packages, session: new player, restore, locked chapter, gate, debounced save, failed write), `release.test.js`.
