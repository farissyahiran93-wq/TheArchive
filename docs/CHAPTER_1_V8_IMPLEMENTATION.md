# Chapter 1 narrative and chat navigation V8

## Story and navigation

- Scene 1 retains its earlier onboarding and contact explanation, then delivers the revised warning in individual bubbles. The player can use a title or ask Sophie to use their name. After the final Send, Sophie adds the player with one named group membership event. Same Old Chaos is opened from Messages or its notification.
- Scene 2 uses ten authored decisions and thirty replies. Noah shares the approved Same Old Chaos photo. Lucas withdraws over the group's approach to privacy and leaves once, reducing the roster from eight to seven. His private conversation follows the existing access rule.
- Scene 3 uses ten decisions and thirty replies across Sophie, Maya, Eli and Noah. Each private conversation has its own saved cursor, queue and draft. Sophie shares the existing public article. After the article is marked read and the three other chats finish in any order, her final conversation arrives. A saved delay leads into the canonical Unknown conversation.
- The original restriction was an effect in `Scene01Chat` that reopened the group whenever Sophie was visible and the shared graph was in Scene 2. Removing that effect lets the group scheduler continue while the player reads Sophie. Thread-specific composers expose choices when that thread has reached a decision.
- The new save fields are optional. V7 in-progress group and private saves keep their authored graph and existing receipts. An older V7 opening can enter V8 at the first group addition. Current replay uses V8 at the group checkpoint. History, drafts, incoming messages and membership remain in the existing save.

## Source and continuity

The Scene 2 and 3 dialogue comes from the supplied V8 screenplays. Noah's reply about Thursdays uses a time-neutral line because the scene establishes no fixed weekday. The group photo and Maya's dinner photo use existing assets under `public/media/chat/v6`. The article retains its existing published details. Scene 4 uses the existing V5 screenplay, TRACE offer and installation rules. Chapter 2 retains its existing progression and saved eligibility.

## Main implementation files

- Screenplay and routing in `src/content/openingV8Script.ts`, `src/content/masterSceneV8.ts`, `src/content/actIRegistry.ts` and `src/game/scene01.ts`.
- Parallel private conversations and persistence in `src/game/openingPrivateV8.ts`, `src/game/engine.ts`, `src/game/types.ts`, `src/game/store.ts` and `src/game/sceneLibrary.ts`.
- Navigation and UI in `src/App.tsx`, `src/ui/Messenger.tsx`, `src/ui/Scene01Chat.tsx`, `src/ui/V8PrivateChat.tsx`, `src/ui/PublicStory.tsx`, `src/ui/MasterScene08Chat.tsx`, `src/ui/Chapter2ActChat.tsx` and `src/game/phonePresentation.ts`.
- Coverage in `src/game/openingV8.test.ts`, `tests/e2e/chapter1-v8.spec.ts` and `tests/e2e/chapter1-release-continuity.spec.ts`, with historical fixtures pinned in companion tests.

## Verification

- Typecheck, lint, diff check and production build passed. Vite reports a large main bundle.
- All 1,631 unit tests passed. Three V8 routes cover every alternative in Scenes 2 and 3, confirm that drafts do not send, preserve the one-time membership change, and exercise three completion orders for the private chats.
- The initial V8 production preview passed a fresh Chapter 1 to Chapter 2 playthrough, including leaving the group while it was active, checking unread state and opening the Scene 2 and Scene 3 photo viewers.
- On the fixed compatibility preview, the Chapter 1 private draft and reload case and three historical Chapter 2 cases passed. The first replay run failed while waiting for its opening. A separate run of the revised test passed once the test advanced the clock until the next decision appeared instead of assuming the opening had settled.

- The full production browser suite on the initial V8 artifact completed with 11 passes, 221 failures and zero skips. It passed the fresh two-chapter route, Chapter 2 media, existing Scene 13 resume and Chapter 3 eligibility. The legacy suite still contains cases that require disabled playtest entry points. A separate older fresh Scene 4 test also expected automatic group entry and has been switched to the shared V8 browser walkthrough.

- All 11 focused browser cases passed on the final V8 production build, including the fresh journey to the Chapter 2 ending, saved Scene 13 recovery, Chapter 3 eligibility, V8 draft reload, obsolete-save export, and all four Chapter 2 media assets. A separate fresh Scene 4 production check also passed through TRACE installation.
- Browser evidence: `test-results/v8-screenshot/chapter1-v8-V8-parallel-ch-f954c-liver-other-unread-messages/maya-draft-after-reload.png`.

## Remaining continuity check

The follow-up implemented the [Scene 4 side conversations](CHAPTER_1_SCENE_4_SIDE_CONVERSATIONS.md) from the archived V6 screenplay and supplied waterfront asset.
