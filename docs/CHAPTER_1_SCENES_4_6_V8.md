# Chapter 1 Scenes 4–6 V8

## Flow

- **The Unknown Sender** uses ten decisions and thirty branches. The sender describes a partial archive and uncertainties about Daniel's records. The Scene 4 offer contains TRACE information only. Installation follows a separate game action. Deferring and declining preserve the existing reconsideration route. The introductory conversation records completion independently of installation permission. A selected response appears in one bubble, with its continuation shown at separate beats.
- **The Digital Archive** uses ten decisions and thirty branches. The original DNL_PHONE_ARCHIVE.arc opens as a separate chat attachment with existing source boundaries. The player inspects, transfers and starts recovery separately. The existing interrupt caps recovery at 20% on a 0–100 scale. The player opens the family message, June message and both notes individually and visits Activity Logs.
- **The Missing Hour** uses four two-decision topics and a two-decision finale. Completed topics disappear from the selector, which stays hidden during typing. The selector uses June without a surname. Opening the gap in the canonical activity records enables the final discussion. Its conclusion registers one unverified finding and hands off to Sophie's existing Scene 7 conversation and call. Recovery stays at 20%.

The V8 route starts after Scene 3 V8. Existing started conversations retain their saved versions. The original four fragment IDs, text and evidence status remain available. The gap uses the existing 19:00 and 20:00 boundary records. Lucas and Ana now send independent Scene 4 private messages. See [Scene 4 side conversations](CHAPTER_1_SCENE_4_SIDE_CONVERSATIONS.md) for the source, save behavior and verification.

## Implementation

- Authored lines in `src/content/scene04V8.ts`, `src/content/scene05V8.ts` and `src/content/scene06V8.ts`.
- Versioned progression in `src/game/masterScene04.ts`, `src/game/masterScene05.ts` and `src/game/masterScene06.ts`. The shared scheduler in `src/App.tsx` and `src/game/store.ts` also advances an in-progress transfer while the player visits other apps.
- Chat routing, unread presentation, archive attachment and timeline controls in `src/ui/MasterUnknownConversation.tsx`, `src/ui/MasterScene05Conversation.tsx`, `src/ui/MasterScene06Conversation.tsx`, `src/ui/MasterTrace.tsx`, `src/ui/MasterTimeline.tsx`, `src/ui/Messenger.tsx` and `src/game/phonePresentation.ts`.
- The controller traversal in `src/game/traceV8.test.ts` covers all 90 branches across all 24 topic orders. That is coverage of each supplied option and topic order individually. The test does not enumerate every combination of answers and orders.

## Verification

- Typecheck, lint and production build passed. Vite reported its existing main-bundle size warning.
- The final unit suite passed 1,655 of 1,655 tests. Test fixtures exercise all 90 authored response branches across the 24 topic orders.
- Five historical browser cases passed on the compatibility preview, including Scene 5 manual recovery, Scene 6 Board discovery and Chapter 2 continuation, private disclosure and membership.
- A production-preview browser walkthrough exercised a new save, manual installation after deferring, the four TRACE inspections, switching away from an active topic, the 19:00–20:00 finding, Sophie's approved voice call, the Chapter 2 ending and Chapter 3 eligibility. Early runs exposed test-clock and ambiguous progress-bar selectors. Both were corrected before a passing production run.
- The source files retain the approved photos and audio. The browser-driven checks are automated. A separate human-led walkthrough and the entire historical browser suite were not repeated for this revision.
- The last production preview, `dist/trace-v8-current`, passed all five selected browser cases. The run includes the fresh two-chapter journey, the dedicated V8 Missing Hour walkthrough, a resumed Chapter 2 save, Recovered Audio 003 and the three Chapter 2 photo attachments. The Board screenshot is in `test-results/trace-v8-current/master-scene04-fresh-game--c79cf-er-V8-and-can-install-TRACE/missing-hour-board.png`.
