# Chapter 1 — The First Trace

GREYHAVEN is the game, TheArchive is its repository, TRACE is its recovery application, and Same Old Chaos is its group chat. The campaign registry is `src/game/campaign.ts`, which consumes the official titles from `src/content/masterChapterMetadata.ts`. Chapter 2 continues through the saved Scene 10 completion receipt. Chapters 3–4 continue from persisted completion receipts. Chapter 5 has an executable Scene 41–50 route and ending. Production browser tests have completed it from a seeded Chapter 4 save and as part of a continuous New Game playthrough using V10 automatic recovery. The recovery milestones are 20%, 40%, 60%, 80% and 100%.

| Scene | Official title | Playable transition |
| --- | --- | --- |
| 01 | A Message from Sophie | Sophie describes an unnamed, starred number in a derived export. The revised warning leads to Sophie adding the player. The player opens the group from Messages. |
| 02 | The Uninvited Guest | V8 follows the friends in Same Old Chaos across ten decisions and thirty options. Daniel stays offline. The group goes from eight to seven when Lucas leaves after the disagreement about privacy. The approved group photo appears in the chat. |
| 03 | Just Between Us | Sophie shares Nora Vance's Greyhaven Bulletin article as optional reading. Its publication date is three calendar days before the saved New Game date. Maya, Eli and Noah send private messages in separate threads that can be completed in any order. Sophie returns for Goodnight once those three conversations are complete. |
| 04 | Cipher | The anonymous contact introduces a partial archive and adopts Cipher as a codename. V11 grants TRACE access after the final sent response. V10 retains its ten decisions and optional-viewer routes. |
| 05 | The Digital Archive | On V11, actual TRACE Level 1 completion awards the 10% receipt and unlocks the incomplete June archive fragment. Cipher discusses the recovered excerpts over ten decisions. V10 retains narrated recovery and V9 preserves its two decisions and existing TRACE missions. |
| 06 | The Missing Hour | On V11, TRACE Level 2 completion awards the 20% receipt. V10 retains narrated recovery. Cipher discusses the 19:00–20:00 gap over ten decisions. The Board registers the unresolved gap and Sophie’s Scene 7 call becomes available. |
| 07 | Sophie’s Call | A sent reply precedes the call. Sophie sends Daniel_Contacts_Export and keeps the full document private. The player can submit only its damaged fragment for temporary analysis. |
| 08 | Maya’s Last Check-In | Maya shares a screenshot for optional viewing and discusses Daniel's reference to Lucas and “another copy.” |
| 09 | The Secondary Card | Maya shares GH-DSC-03-A in the same conversation. The player may explicitly send a limited clue to Unknown. |
| 10 | The Warning | The public inventory matches the reference. A separate physical handwritten card appears in Sophie's final call. The warning ends Chapter 1 and marks Chapter 2 — The Other Copy as the next chapter. |

The seven original members are Daniel Mercer, Sophie Mercer, Maya Chen, Lucas Grey, Noah Reed, Ana Pierce and Eli Ward. Membership determines group receipts. Presence determines online indicators. Private messages require explicit recipient receipts. The identities of Eli and Unknown remain separate in player-facing Chapter 1 surfaces. Group access does not expose private conversations, and external evidence does not increase TRACE recovery. The Investigation Board is a separate app.

The ending is **DO NOT CONTACT THE STARRED NUMBER**. Scene 10 is the final playable scene in Chapter 1.

## Save compatibility

Continue keeps stored dialogue revisions inside the approved campaign. Play from Scene 2 opens V8 and Play from Scene 4 opens V5 from compatible entry checkpoints. Older campaign saves are available to download. An explicitly confirmed New Game archives the old primary save, retains device preferences and starts V11. Existing V10 saves retain their compatibility path. The normal game never converts an older campaign's progress into completed current scenes.

Archived implementation reports and source briefs describe historical decisions. Use this document and the registry for current gameplay instructions. The `compatibility-qa` browser mode is reserved for historical regression fixtures.

## Owner canon revision — 9 December 2026

The owner designated the supplied Scene 10 videos as authoritative visual sources. The starred contact display ends in **09**; no unseen digits are inferred. The supplied Scene 10 video `2.mp4` visibly shows a reference card marked `GH-DSC-03-A`, a star-like symbol, and a circular GH mark in the folder. The separate card visible in `6.mp4` bears the starred number and the inscription “DO NOT CONTACT THIS NUMBER!!”. A reference code and a warning remain separate observations; the video alone does not prove authorship, custody, a document's contents or Daniel's fate. Sophie's existing spoken wording is retained as a paraphrase until the embedded and separate audio are reviewed. Already delivered dialogue, evidence receipts and saved event IDs are not rewritten.

This revision supersedes the earlier masked ending 41 and the visual mismatch rationale in prior reports. It does not assert that the videos or their embedded audio have passed complete spoiler and playback review; that work remains required before public approval.

## V12 continuity clarification

Sophie found the player’s number in a saved contact export in the shared folder; she cannot tell who added it. The reference card and physical warning card remain separate. Scene 10 records Sophie’s branch-specific text replies after the player sends a choice. Previously delivered text and receipts remain intact. See [player-number continuity audit](V12_PLAYER_NUMBER_CONTINUITY_AUDIT.md); later-chapter identities are developer-only.
