# Firestore (default)

The API alone reads and writes. All client SDK operations including personal reads are denied. server/firebaseAdmin.mjs verifies a Google ID token with revocation checking. Paths derive from its UID. src/platform/firebase.ts defines the profile, save, order and role shapes. Server validation uses explicit operation branches, bounded IDs, normalized names, integer limits, whitelisted actions and document ownership.

|Path|Meaning|
|---|---|
|users/{uid}|uid, id, name, nullable avatar, status, schema, complete, login auth time, created and lastLogin server timestamps|
|playerIds/{id}|Unique uid reservation, never an authorization credential|
|users/{uid}/saves/{hash}|Hash of story and run. Revision zero is a registration. Later revisions hold a compressed snapshot and checkpoint digest.|
|users/{uid}/progress/{story}|Active run metadata and server save time|
|users/{uid}/receipts/{request}|Request fingerprint, result and revision|
|users/{uid}/events/{hash}|Untrusted run event, separate from verified completion|
|users/{uid}/preferences/{story}|Detective name and explicit interest flags for Greyhaven. Adapter settings include captions and volume from 0 through 100.|
|users/{uid}/entitlements/{story_episode}|Active access, source order or reviewer and update time|
|users/{uid}/completions/{story_episode}|Independent evidence, reviewer and verification flag|
|stories/{story}|Published status, schema, version, order, episodes, free, released map, sales and products by episode. Additional stories supply scenes as a map of episode number to scene count.|
|stories/{story}/episodes/{number}|Additional story package version and sha256. Greyhaven uses pinned runtime manifests.|
|storyVersions/{version}|Reserved for future version history. Active version lives on the story.|
|orders/{id}|Player, UID, frozen product, currency, price in minor units, episodes and state|
|payments/{referenceHash}, paymentReviews/{order}|Unique approved reference and terminal review|
|adminUsers/{uid}, adminAuditLogs/{id}|Matching active claim registry and append-only management history|
|platformSettings/main|ordersEnabled, default off|

The demo seeds Greyhaven version V13, schema 1, five episodes and one free. Unset release flags deny access. Existing single-field and document-ID indexes support current filters, aggregates and cursors. Binary snapshots are exempt. No composite indexes are needed for the present queries. Player catalog and progress cap at 50, grants at 200 and order history at 30. These are bounded summaries. Admin pages use 20 rows. Monitor read and write usage against [Firestore quotas](https://firebase.google.com/docs/firestore/quotas) before allowing real traffic.
