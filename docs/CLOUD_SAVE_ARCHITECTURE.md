# Cloud save architecture · V16 proposal

## V16 local implementation · 23 December 2026

Greyhaven continues through PlayerBackend, SyncJournal, v12_read_save and the existing receipt transaction. Historical storage keys, schema and restoration consent remain unchanged. The journal encoder in src/game/journalCompression.ts emits the existing LZ1 UTF-16 format. Decoding still uses lz-string.

For registered additional stories, integrations.ts injects storyService. One primary run per account and story. Check the current subject on both sides of each RPC. Persist a versioned draft under the owner/story key before writing. With Web Locks the service serializes writes across tabs. v16_save checks p_owner against auth.uid(), publication, entitlement, episode, scene, schema, run and revision. A player row lock serializes receipt lookup and mutation. Replay the identical request after an uncertain acknowledgement. A different digest fails and a stale revision returns 40001. Only the matching receipt clears its draft. Read with v15_read_save. Expose pending() for conflict review and retry() for uncertain delivery. Never automatically overwrite a newer device save. No destructive run reset API. A full localStorage quota blocks the additional-story write before network submission. Large Greyhaven transactions use their existing IndexedDB path. Live cross-device latency remains unmeasured.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


## Two existing paths, one service contract

Greyhaven already uses V12 playthroughs, game_saves, save_write_receipts and recovery logic. src/backend/registrationQueue.ts, saveOutbox.ts and syncJournal.ts coordinate requests. src/game/save.ts holds local persistence and synchronous journal fallback. src/platform/runtime.ts reads IndexedDB primary and a potentially newer pending journal. A malformed pending journal must not cause an empty-start overwrite. Preserve the-archive:game-save:v1 untouched. Preserve the-archive-reboot and its historical keys and owner namespaces.

The pending V15 path for other stories has v15_read_save and v15_write_save. Writes reject Greyhaven and wrong snapshot story, require entitlement and use revision zero for insert or matching revision for update. Conflict raises 40001. v151_guard_story_write guards version regression, owner/story mutation, revision steps and locked prior episodes. No general request replay ledger, multiple playthrough key or named slot exists on story_saves. Do not route Greyhaven into it. v15_player still assumes a verified active Google player. Client progress cannot grant paid access.

~~~mermaid
flowchart TD
 Input[Player confirms action] --> Local[Journal and durable local checkpoint]
 Local --> Queue[Owner-scoped outbox]
 Queue --> Verify[Check current subject and story version]
 Verify --> Lock[Lock run and inspect request receipt]
 Lock --> Replay{Prior request?}
 Replay -->|Same payload| Existing[Return original receipt]
 Replay -->|Changed payload| Deny[Reject reuse]
 Replay -->|New| Compare{Expected revision?}
 Compare -->|No| Conflict[Preserve both versions and ask for resolution]
 Compare -->|Yes| Atomic[Write snapshot and receipt atomically]
 Atomic --> Ack[Clear only matching acknowledged journal]
 Existing --> Ack
~~~

## Proposed adapter contract

The client submits story ID, immutable playthrough UUID, slot, request UUID, expected revision, schema and content versions, chapter/scene, snapshot and a bounded envelope. Resolve player from verified caller. Validate canonical story and checkpoint range, active playthrough, ownership, entitlement, version compatibility and payload size before writing. Calculate a canonical request digest server-side. Use a unique owner/story/run/request constraint. Return server revision, request identity, update time and digest. Resolve ambiguous network loss by reading the receipt before resending. A repeated request with changed content fails. Distinguish stale revision from transient serialization retries.

Keep Greyhaven on its existing protocol. For a second story choose a single primary slot initially. Before promising multiple slots, extend existing run ownership and receipts using a forward migration after checking every V12 query. Do not widen Greyhaven predicates globally. Use owner/story/run/slot keys in all local APIs including broadcasts, fallback, restore and export. A reset creates a new run within one story, not a global clear. Quarantine a stale draft after subject switch. Retain old runs and revision history until recovery is verified.

## Conflict and performance gates

Two browsers writing revision N must produce exactly one N+1 and a recoverable conflict. Test lost acknowledgments, offline restart, cloned tabs, journal interruption, quota failure, token expiry mid-flight, schema downgrade and locked episode reload. No silent last-writer-wins. Recovery must preserve all delivered letters, evidence and checkpoints and the Chapter 1 20% cap.

The V15.1 long-route profile attributed about 85% of sampled CPU to compression. Measure serialization, compression, commit, main-thread blocking and replay separately on approved large fixtures. Prototype incremental journaling only after approval. Require crash-safe replay parity with the old format before switching writers. Keep synchronous safety until an alternative is proved. Proposed initial gate is three uninterrupted runs on the same reference machine with zero quota exceptions, duplicate sends, stale acknowledgments or lost drafts. Set a measured device latency budget before rollout.
