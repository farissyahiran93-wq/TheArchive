# Checkpoints and recovery

A Greyhaven registration request identifies its run. Additional stories retain the V16 pending draft contract. Each write binds UID, story, run, episode, scene, schema, expected revision, request and exact JSON digest. The Firestore transaction compares revisions and commits the snapshot, current pointer and receipt together. Replays return the original revision only for an identical fingerprint. A stale revision returns conflict and the pending journal remains available. Older archived runs do not normally displace newer ones.

The browser keeps IndexedDB and LZ journal behavior. Firebase scopes local keys by project and UID, even when an old subject string happens to match. Build the private runtime and shell with the same selector. The Firebase bridge gzip-compresses large transport payloads. The server uses Brotli quality 5 for the stored binary and verifies SHA-256 when restoring. Reject above 24 MB decoded or 900,000 compressed bytes. No chunk pointer exists. Oversized or incompressible requests can hit HTTP limits earlier. Preserve the local journal on failure. Never treat an unconfirmed write as saved. Existing delivered messages are part of the checkpoint. No static story catalog, media or dialogue packages are added.

|Checkpoint|JSON bytes|Stored bytes|
|---|---:|---:|
|Episode 1|2415|841|
|Episode 3|363937|43889|
|Episode 5|515610|67590|
|Historical V10|5450875|53910|

Episode samples use actual QA states plus synthetic registration IDs. Their compressed sizes vary slightly with each random ID. The V10 test uses the compressed API request, Firestore transaction and response path. The first gzip-only experiment rejected V10, prompting the transport and storage changes. The visible position is a routing hint. Only independent staff review can establish episode completion.

For a new additional-story playthrough, pass the current checkpoint and true as the fifth save argument. The prior run and revision must still match, preventing a delayed restart from replacing a newer run. The old snapshot stays in its own document. Use settings() to read and settings({captions:true,volume:25}) to persist that story’s preferences.

On reconnect the existing queue retries durable requests. An empty device can restore after checking the remote timestamp and attaching the confirmed revision. For divergent devices preserve both copies, compare server revision and local journal and resolve manually. Never clear IndexedDB or the old the-archive:game-save:v1 key to force restoration.
