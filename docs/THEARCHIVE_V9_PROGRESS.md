# V9 campaign integration

| Scene | V9 campaign |
| --- | --- |
| 1–3 | Existing conversations, ten Scene 3 decisions and optional dated Bulletin article. |
| 4 | Anonymous introduction, five decisions and fifteen options. Explicit installation links the archive. Lucas and Ana remain optional. |
| 5 | Levels 1–2 reach 10%. Messages and Notes unlock. Unknown discusses two excerpts through two decisions and six options. |
| 6 | Levels 3–4 reach 20%. Activity Logs unlock. Unknown explains the 19:00–20:00 gap. One decision with three options registers The Missing Hour and hands off to Sophie. |
| 7 | Existing call and export delivery. The matching starred number is registered through the conversation. |
| 8 | Maya’s original screenshot remains optional. Unknown discusses the limits of a star in his own copy. |
| 9 | Existing Maya card and photo. Sending a clue to Unknown remains voluntary. |
| 10 | Automatic public inventory match from the card, followed by the existing call and warning. |
| 11–12 | Existing warning and group conversations, including Noah’s coffee photo. Lucas stays outside the group. |
| 13 | Existing Lucas private chat. The backup capture is optional. |
| 14 | TRACE compares the readable records. Unknown distinguishes a missing match from proof of absence. Ten decisions and thirty options. |
| 15 | Levels 5–6 reach 30%. Canonical partial records unlock with an incoming Unknown message. |
| 16 | Independent Ana, Maya and Noah conversations with approved photos. |
| 17 | TRACE matches the record event. Eli explains the sequence and the limits of attribution. |
| 18 | Nora’s introduction, conditional recognition from the Bulletin and optional disclosure. |
| 19 | Levels 7–8 reach 40%. Approved Audio 003, transcript and player become available in chat. |
| 20 | The final conversation registers Previous Revision and Chapter 3 eligibility. The revision remains locked. |

Chapter 2 retains 100 primary decisions and 300 options. The game saves the active puzzle, remaining moves, completion credit and incoming chat queues. Replays and retries leave earned credit intact. The existing playtest flag enables the shortcut outside production.

## Save compatibility and canon

V8 migration credits Levels 1–4, 1–6 or 1–8 when the corresponding data was already unlocked. Pending timed recovery moves to the equivalent puzzle checkpoint. Existing conversations use their saved dialogue version, and the original story date and media position remain in the save. Earlier campaign entry points keep their existing controllers.

The developer-only [Unknown Sender continuity](THEARCHIVE_UNKNOWN_V9_CANON.md) supersedes the earlier identity, source and reveal plans. Unknown learns from the copy Daniel made available. Eli remains a separate character. The active chapters preserve the anonymity of Unknown and the unrevealed source chain behind the player’s number.

## Verification

The production acceptance scenario starts a fresh save, solves eight boards with actual swaps and reloads after the first valid move. The route leaves the Bulletin, recovered records and audio unopened.

The previous full browser suite had 220 failures. Their existing setup, obsolete screenplay and fixture issues remain tracked. This phase targets the V9 production route and media, save and navigation regressions.

| Check | Result |
| --- | --- |
| Typecheck | Passed |
| Lint | Passed |
| Production build | Passed with the existing bundle-size warning |
| Full unit suite | 1,680 passed in 98 files |
| Targeted production browser suite | 7 passed |
| Fresh Chapter 1–2 acceptance | Passed with eight actual missions; 40% and Chapter 3 eligibility restored after reload. |
| V8 migration | Passed in Chromium with a historical 40% save. Original date, audio position and sent choices retained. |

The production route kept TRACE at 20% after Chapter 1, then reached 30% and 40% at the final checkpoints. The player left the Bulletin, recovered fragments, Activity Logs, Investigation Board and recovered recording unopened. Browser automation accelerated scripted delays and advanced the existing call clips by their media events. A separate browser test played the approved recording and verified the corrupted, spoken and interrupted cues, cursor restoration and replay. The group and private photos, optional Bulletin and Scene 4 side chats passed their targeted checks.

The first acceptance runs exposed two issues. The inventory match did not start the call, and the ending could close before its durable receipt finished saving. The final run passed with automatic handoff and a save-before-exit change. A legacy audio fixture now explicitly exercises its historical route. A separate migration test covers the V8 conversion. The historical full browser suite was not rerun, so the prior 220 failures remain open.

## Campaign screenshots

- [trace-installation](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/trace-installation.png)
- [campaign-mission](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/campaign-mission.png)
- [recovery-10](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovery-10.png)
- [recovered-data-chat](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovered-data-chat.png)
- [recovery-20](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovery-20.png)
- [missing-hour-chat](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/missing-hour-chat.png)
- [document-comparison-chat](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/document-comparison-chat.png)
- [recovery-30](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovery-30.png)
- [recovered-audio-chat](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovered-audio-chat.png)
- [recovery-40](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/recovery-40.png)
- [chapter2-completion](../test-results/v9-release-check/chapter1-release-continuit-3fea9--1-and-2-in-one-mobile-save/chapter2-completion.png)

## Modified files

- `docs/CHAPTER_1_CANONICAL_FLOW.md`
- `docs/THEARCHIVE_CANON_LOCK_2026-11-05.md`
- `docs/THEARCHIVE_CHAPTER_MASTER_PLAN.md`
- `docs/THEARCHIVE_NARRATIVE_STATE_SPEC.md`
- `docs/THEARCHIVE_STORY_BIBLE.md`
- `docs/THEARCHIVE_UNKNOWN_V9_CANON.md`
- `docs/THEARCHIVE_V9_PROGRESS.md`
- `src/App.tsx`
- `src/content/campaignRecoveryDialogue.ts`
- `src/content/unknownV9.ts`
- `src/game/campaignChapter2.test.ts`
- `src/game/campaignRecovery.test.ts`
- `src/game/campaignRecovery.ts`
- `src/game/chapter2Discussion.ts`
- `src/game/chapter2Finale.ts`
- `src/game/chapter2Recovery.ts`
- `src/game/engine.ts`
- `src/game/masterCaseFile.ts`
- `src/game/masterContinuations.ts`
- `src/game/masterScene04.ts`
- `src/game/masterScene05.ts`
- `src/game/masterScene06.ts`
- `src/game/mayaConversationV3.ts`
- `src/game/npcDelivery.ts`
- `src/game/openingPrivateV8.ts`
- `src/game/phonePresentation.ts`
- `src/game/sophieScene07Chat.ts`
- `src/game/store.ts`
- `src/game/types.ts`
- `src/ui/CampaignRecoveryMissions.tsx`
- `src/ui/Chapter2ActChat.tsx`
- `src/ui/Chapter2TraceFinale.tsx`
- `src/ui/MasterScene05Conversation.tsx`
- `src/ui/MasterScene06Conversation.tsx`
- `src/ui/MasterTimeline.tsx`
- `src/ui/MasterTrace.tsx`
- `src/ui/MasterUnknownConversation.tsx`
- `src/ui/Messenger.tsx`
- `src/ui/TraceRecoveryPreview.tsx`
- `src/ui/trace-recovery-puzzle.css`
- `tests/e2e/chapter1-release-continuity.spec.ts`
- `tests/e2e/chapter1-trace-v9.ts`
- `tests/e2e/chapter1-v8-opening.ts`
- `tests/e2e/chapter2-playthrough.ts`
- `tests/e2e/chapter2-trace.spec.ts`
- `tests/e2e/master-scene04.spec.ts`
