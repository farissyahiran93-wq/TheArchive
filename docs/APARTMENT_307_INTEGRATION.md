# Apartment 307 in The Archive

Owner decision, 25 December 2026: Apartment 307 joins The Archive as a full story ("way A"): one Google account and Player ID, cloud saves, and the same payment queue. Chapter 1 is free; chapters 2–5 are paid like Greyhaven. Staff (active admin or owner, MFA-verified) play every chapter of both stories without locks, for testing. Apartment 307's code is copied into this repository by a script; the Apartment308 project stays the source. Voice licences are undecided: Apartment 307's calls were generated on ElevenLabs' free plan, so paid chapters must not go on sale until they are regenerated on a paid plan.

## Phases

| Phase | Scope | Status |
|---|---|---|
| 1 · Platform | Firebase delivery for additional-story packages and media, chapter access rules, staff testing access, per-story access in the account, purchase dialog for any story, admin profile per story | Branch `apartment307-platform` (on top of `admin-payments-dashboard`) |
| 2 · Adapter | Copy script from Apartment308; Apartment 307 engine mounted through the adapter; chapters built as data packages; saves through `storyService`; media through `media()` | Not started; after Apartment V8 (phone test, Ryan video fix) |
| 3 · Release | Packaging and upload script (Firebase Storage + `stories/apartment307` documents), release-audit allowlist for the adapter modules, inventories, end-to-end test, staged launch as `testing` (staff only), then `published` | Not started |

## Platform rules (phase 1)

- **Players, additional stories:** a chapter opens when it is released and free or purchased, and, for chapter n > 1, the player's own saved progress (`users/<uid>/progress/<story>`) is past chapter n-1 or at its last scene (`stories/<id>.scenes[n-1]`). No staff verification is needed. Greyhaven keeps its existing staff-verified completion rule.
- **Staff:** `principal` gives `admin`/`owner` only with an active `adminUsers` record matching the token claim, and `identity` requires MFA for staff tokens. Staff open every chapter of `published` or `testing` stories without purchase, release or progress, may save there, and see `testing` stories in their catalog. A role claim without an active staff record is a player.
- **Objects:** in the private bucket under `stories/<id>/<version>/episodes/<n>/<sha256>.json` (one data package per chapter) and `stories/<id>/<version>/media/<sha256>.<ext>` (jpg, png, webp, mp3, mp4). Each chapter document `stories/<id>/episodes/<n>` holds `version`, `sha256` and a `media` map of `name → {sha256, ext}`. Shared media (avatars, icons, sounds) belongs to chapter 1.
- **Delivery:** `/api/protected-content` with `asset: 'story-package'` or `'story-media'` plus `version` (and `name` for media). The server checks identity and chapter access before signing a 120-second URL; the client checks the URL path and the SHA-256 of the bytes.
- **Account:** `v16_account.access` maps each listed story to the episodes this account opens; Greyhaven's `chapters` is unchanged for players and 1–5 for staff.

## Adapter contract

`Adapter(context) → {mount(host) → unmount}` with `story`, `playerId`, `saves` (cloud saves), `load(episode)` (data package), `media(episode, name)` (verified Blob; the adapter owns object URLs), `access` (episodes open now) and `requestAccess(episode)` (opens the platform purchase dialog). Before asking for chapter n > 1 the adapter saves progress at the last scene of chapter n-1. Packages are data only; adapters are compiled into the reviewed bundle.

Tests: `src/backend/firebaseStories.test.js` (access, media, delivery, staff saves, account); emulator additions in `scripts/v17-emulator.mjs`.
