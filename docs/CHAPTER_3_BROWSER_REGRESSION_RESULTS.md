# Chapter 3 closure — browser test results

Each row is reported by Playwright for the release build or the compatibility project. A PASS is not a manual verification of the audio. All 245 tests passed in ten batches. After an additional fix to the legacy Chapter 5 call-history label, batch 01 (25 tests, including Chapters 1–5 and Calls) was rerun and passed on the final build; batches 02–10 reflect the immediately preceding build.

## Batches

| Batch | Result |
| --- | --- |
| 01 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 02 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 03 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 04 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 05 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 06 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 07 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 08 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 09 | 25 passed; 0 failed; 0 skipped; 0 flaky |
| 10 | 20 passed; 0 failed; 0 skipped; 0 flaky |

## Individual tests

| Batch | Project | Test | Result |
| --- | --- | --- | --- |
| 01 | production | bulletin-story-date.spec.ts:6 — optional Bulletin preview and full article retain their saved publication date | PASS |
| 01 | production | canonical-campaign.spec.ts:5 — normal entry ignores old route switches and keeps an obsolete save available for export | PASS |
| 01 | production | chapter1-release-continuity.spec.ts:33 — fresh game completes Chapters 1–5 in one mobile save | PASS |
| 01 | production | chapter1-v8.spec.ts:16 — V8 parallel chats preserve a draft through reload and deliver other unread messages | PASS |
| 01 | production | chapter2-the-other-copy.spec.ts:6 — a completed Chapter 1 save opens Scene 11 in the existing Sophie chat | PASS |
| 01 | production | chapter2-the-other-copy.spec.ts:34 — V9 hands off to Lucas privately and keeps the backup capture optional | PASS |
| 01 | production | chapter2-trace.spec.ts:24 — transfers the earlier fragment by hand and compares the readable region in TRACE | PASS |
| 01 | production | chapter2-trace.spec.ts:76 — plays Recovered Audio 003 at 40% and restores the media cursor after reload | PASS |
| 01 | production | chapter2-trace.spec.ts:121 — plays all 100 decisions from the Chapter 1 completion receipt to Chapter 3 eligibility | PASS |
| 01 | production | chapter2-trace.spec.ts:139 — resumes an existing Scene 13 save through interrupted TRACE and conversations | PASS |
| 01 | production | chapter2-trace.spec.ts:155 — Supplied Chapter 2 photos open from their group and private chat messages | PASS |
| 01 | production | chapter2-trace.spec.ts:187 — migrates completed V8 TRACE checkpoints without replaying chat or changing its date | PASS |
| 01 | production | chapter2-trace.spec.ts:50 — reopens a completed final conversation and locates the locked revision | PASS |
| 01 | production | chapter3-voice.spec.ts:6 — Chapter 3 call survives reload and fits a 360px phone | PASS |
| 01 | production | chapter3-voice.spec.ts:6 — Chapter 3 call survives reload and fits a 390px phone | PASS |
| 01 | production | chapter3-voice.spec.ts:37 — answered call survives interruption without restarting audio | PASS |
| 01 | production | chapter3-voice.spec.ts:56 — all five voice files load audio metadata | PASS |
| 01 | production | chapter3.spec.ts:8 — Chapter 3 plays from the Chapter 2 ending through all 100 decisions | PASS |
| 01 | production | chapter4.spec.ts:9 — completed Chapter 3 save plays all 100 Chapter 4 decisions with text call and persistent reveal | PASS |
| 01 | production | chapter5.spec.ts:8 — Chapter 5 plays all 100 decisions from a completed V10 save without new media | PASS |
| 01 | production | master-scene01.spec.ts:8 — new game delivers the first message on Home without opening the chat | PASS |
| 01 | production | master-scene04.spec.ts:23 — fresh game adopts Cipher and continues after deferring TRACE | PASS |
| 01 | production | scene04-sides.spec.ts:6 — Scene 4 side chats restore a Lucas draft while Ana sends her waterfront photo | PASS |
| 01 | production | trace-recovery-preview.spec.ts:4 — production excludes the TRACE recovery preview | PASS |
| 01 | compatibility | act-i-final.spec.ts:18 — all nineteen pinned FINAL Sophie decisions finish and the article lead resumes naturally in the open chat | PASS |
| 02 | compatibility | act-i-final.spec.ts:37 — final Scene 01: defer, resume, explicit Continue, JOIN and manual group opening on a small phone | PASS |
| 02 | compatibility | act-i-final.spec.ts:59 — final Scene 02: private sender request preserves group, navigation and reload, then manual return | PASS |
| 02 | compatibility | act-i-final.spec.ts:85 — final Scene 03: disclosure and secondary choices each require Send and survive reload | PASS |
| 02 | compatibility | ch01-master-boundary.spec.ts:5 — historical master-route save ends on Goodbye and stays outside Unknown/Archive after reload | PASS |
| 02 | compatibility | chapter1-official.spec.ts:11 — official structure: manual sources, diff, contacts, count, claim, board and role end Chapter 1 without launching Chapter 2 | PASS |
| 02 | compatibility | chapter1-official.spec.ts:64 — Unknown warning is once-only and leaves Lucas choice intact | PASS |
| 02 | compatibility | chapter1-official.spec.ts:82 — warning disclosure is optional, selected before Send and acknowledged by Sophie only afterwards | PASS |
| 02 | compatibility | chapter1-official.spec.ts:95 — no-sharing technical guidance is an explicit action and does not send a player message to Eli | PASS |
| 02 | compatibility | chapter1-v2-finale.spec.ts:12 — tagged Scene 06 opens the manual v2 lead and keeps the Byline out of the ten-scene registry | PASS |
| 02 | compatibility | chapter1-v2-finale.spec.ts:66 — Scene 10 returns Home, rings, and requires explicit call responses | PASS |
| 02 | compatibility | chapter1-v2-finale.spec.ts:102 — desktop call remains usable without audio and after decline | PASS |
| 02 | compatibility | chapter2-access.spec.ts:47 — Unknown arrives above Home after Sophie completes, without opening itself | PASS |
| 02 | compatibility | chapter2-access.spec.ts:47 — Unknown arrives above Contacts after Sophie completes, without opening itself | PASS |
| 02 | compatibility | chapter2-access.spec.ts:47 — Unknown arrives above TRACE after Sophie completes, without opening itself | PASS |
| 02 | compatibility | chapter2-access.spec.ts:47 — Unknown arrives above Messages after Sophie completes, without opening itself | PASS |
| 02 | compatibility | chapter2-access.spec.ts:58 — Unknown branches, explicit Send, retained decline, consented install, recovery and group readiness | PASS |
| 02 | compatibility | chapter2-access.spec.ts:130 — package questions are idempotent and an unsent response survives reload without sending | PASS |
| 02 | compatibility | chapter2-continuation.spec.ts:24 — Scenes 10–15: silent group, optional Lucas, comparison, Sophie, recovery, private help and Nora-only disclosure end at Maya | PASS |
| 02 | compatibility | chapter2-continuation.spec.ts:88 — disclosure preview is retained at 320px and cancel cannot send to anyone | PASS |
| 02 | compatibility | chapter2-continuation.spec.ts:98 — Nora appears in the roster only after Maya invites her and the visible join event survives reload | PASS |
| 02 | compatibility | chapter2-reunion.spec.ts:10 — reunion, privacy, optional humanizing SPY, quiet Mirror interlude and Maya/Lucas reflection | PASS |
| 02 | compatibility | chapter2-reunion.spec.ts:68 — matching access threads suppress the empty inbox message while an unmatched search shows it | PASS |
| 02 | compatibility | character-followups.spec.ts:3 — public-fact private contacts and consented group reunion persist without duplicate members | PASS |
| 02 | compatibility | character-followups.spec.ts:79 — declining Maya Messages keeps her referral readable in the Bulletin inbox | PASS |
| 02 | compatibility | chat-polish.spec.ts:4 — Sophie groups avatars and the group stays reachable from Messages at 320px | PASS |
| 03 | compatibility | chat-polish.spec.ts:4 — Sophie groups avatars and the group stays reachable from Messages at 390px | PASS |
| 03 | compatibility | daniel-life.spec.ts:5 — all twelve mirror apps, historical chat alignment and exit work at 320px without live actions | PASS |
| 03 | compatibility | daniel-life.spec.ts:34 — birthday puzzle has no locked text leak, preserves wrong attempts and reads optional note after reload | PASS |
| 03 | compatibility | daniel-life.spec.ts:72 — Mail enables recovery, test preview opens it immediately and the delayed group remains manual | PASS |
| 03 | compatibility | daniel-life.spec.ts:103 — Nora article, appointment and map observation are independent and the browser never requests a real website | PASS |
| 03 | compatibility | daniel-life.spec.ts:130 — old running jobs open immediately for testing without replacing their deadline | PASS |
| 03 | compatibility | daniel-life.spec.ts:140 — photo placeholders use the full-phone X viewer and calendar month is remembered between apps | PASS |
| 03 | compatibility | foundation.spec.ts:4 — mobile setup, explicit send, refresh, search and map | PASS |
| 03 | compatibility | foundation.spec.ts:40 — narrow phone layout and message history indicator | PASS |
| 03 | compatibility | guidance.spec.ts:6 — guidance on follows the saved reference without unlocking new evidence | PASS |
| 03 | compatibility | guidance.spec.ts:6 — guidance minimal follows the saved reference without unlocking new evidence | PASS |
| 03 | compatibility | guidance.spec.ts:6 — guidance off follows the saved reference without unlocking new evidence | PASS |
| 03 | compatibility | guidance.spec.ts:34 — green guidance pulses gently and becomes static with reduced motion | PASS |
| 03 | compatibility | lucas-conversation-v3.spec.ts:26 — Lucas shares the photo after four Sends and remembers it on the private board | PASS |
| 03 | compatibility | main-menu.spec.ts:27 — replaying a historical Scene 2 starts V8 with a fresh roster and no old reply | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 360 x 780 | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 390 x 844 | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 412 x 915 | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 320 x 568 | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 844 x 390 | PASS |
| 03 | compatibility | main-menu.spec.ts:70 — cinematic menu and scrollable controls at 1440 x 1000 | PASS |
| 03 | compatibility | main-menu.spec.ts:105 — new game confirmation and Continue preserve actual progress; new game starts at the existing lock screen | PASS |
| 03 | compatibility | main-menu.spec.ts:119 — starting v2 archives a historical save and Settings restores its exact story state | PASS |
| 03 | compatibility | main-menu.spec.ts:137 — starting a scene again replaces the primary save and continues with new choices | PASS |
| 03 | compatibility | main-menu.spec.ts:163 — old saves show unavailable context; reduced motion and missing video keep working buttons and the poster | PASS |
| 04 | compatibility | maps-bulletin.spec.ts:21 — map search, categories, pan, zoom and overview work without advancing the case | PASS |
| 04 | compatibility | maps-bulletin.spec.ts:63 — Bulletin source fidelity and responsive reading: light | PASS |
| 04 | compatibility | maps-bulletin.spec.ts:63 — Bulletin source fidelity and responsive reading: dark | PASS |
| 04 | compatibility | maps-bulletin.spec.ts:63 — Bulletin source fidelity and responsive reading: small | PASS |
| 04 | compatibility | master-case-file.spec.ts:5 — Investigation Board preserves recovered sources, private connections and positions into Scene 6 | PASS |
| 04 | compatibility | master-recovery-animation.spec.ts:41 — recovery preserves progress on reload and stops at 20% (mobile) | PASS |
| 04 | compatibility | master-recovery-animation.spec.ts:41 — recovery preserves progress on reload and stops at 20% (desktop) | PASS |
| 04 | compatibility | master-recovery-animation.spec.ts:87 — recovered Sophie and Maya conversations show their photos | PASS |
| 04 | compatibility | master-scene01.spec.ts:21 — master opening persists choices and invitation without starting scene two | PASS |
| 04 | compatibility | master-scene02.spec.ts:18 — seven friends and their guest, ten decisions, Lucas departure and private handoff survive reload | PASS |
| 04 | compatibility | master-scene03.spec.ts:21 — opening Sophie before the handoff does not start Scene 3 until reopening | PASS |
| 04 | compatibility | master-scene03.spec.ts:34 — private handoff opens manually, preserves draft after reload and ends offline | PASS |
| 04 | compatibility | master-scene04.spec.ts:28 — cinematic conversation preserves typing and continues to Scene 5 after TRACE installation | PASS |
| 04 | compatibility | master-scene05-archive-conversation.spec.ts:23 — installation continues directly to an archive conversation and a reversible archive offer | PASS |
| 04 | compatibility | master-scene05.spec.ts:24 — Scene 5 manually recovers and preserves opened sources and sent choices | PASS |
| 04 | compatibility | master-scene06-discovery.spec.ts:5 — player discovers and discusses the activity gap, then retains its board card | PASS |
| 04 | compatibility | master-scene06.spec.ts:37 — Resuming an earlier timeline keeps its evidence and no longer requires the review checklist | PASS |
| 04 | compatibility | master-scene07.spec.ts:51 — Sophie call pauses for a three-tone answer and the external export keeps recovery at 20% | PASS |
| 04 | compatibility | master-scene07.spec.ts:128 — opening the external copy alone supports the whole conversation | PASS |
| 04 | compatibility | master-scene08.spec.ts:18 — Maya screenshot, mugs photograph and Scene 9 continue in one thread at 320px | PASS |
| 04 | compatibility | master-scene08.spec.ts:18 — Maya screenshot, mugs photograph and Scene 9 continue in one thread at 390px | PASS |
| 04 | compatibility | master-scene08.spec.ts:75 — historical Maya conversation resumes its original mid-scene dialogue after reload | PASS |
| 04 | compatibility | master-scene09.spec.ts:22 — Maya’s card, deliberate Unknown disclosure and public search preserve the warning cliffhanger | PASS |
| 04 | compatibility | mirror-native.spec.ts:5 — Daniel phone keeps investigation tools optional and fits narrow screens | PASS |
| 04 | compatibility | natural-flow.spec.ts:13 — natural source conversation, Scene 6 lock and private register close at 320px | PASS |
| 05 | compatibility | natural-flow.spec.ts:13 — natural source conversation, Scene 6 lock and private register close at 430px | PASS |
| 05 | compatibility | natural-flow.spec.ts:89 — optional inquiry needs its sent opt-in, selected question, review and final Send Request | PASS |
| 05 | compatibility | natural-inquiry-resume.spec.ts:7 — saved earlier question resumes after a real opt-in without replacing its text or sending a duplicate | PASS |
| 05 | compatibility | natural-origin.spec.ts:7 — old Scene 4 package save gets the complete trust conversation (installed: false) | PASS |
| 05 | compatibility | natural-origin.spec.ts:7 — old Scene 4 package save gets the complete trust conversation (installed: true) | PASS |
| 05 | compatibility | phase03a.spec.ts:19 — cooperative handle route: real comparison, explicit Send, reply, refresh and editor check | PASS |
| 05 | compatibility | phase03a.spec.ts:99 — narrow anonymous skeptical route preserves no-share and no duplicate tip | PASS |
| 05 | compatibility | phase03b-complete-route.spec.ts:7 — skeptical public route reaches the source-limited S30 ending and survives reload | PASS |
| 05 | compatibility | phase03b-late-tip.spec.ts:4 — no-tip civilian completes private research, then sends a minimal late tip without repeating GCRO | PASS |
| 05 | compatibility | phase03b-opening.spec.ts:33 — quiet source route reaches the public editor note without R02 or unsolicited Maya question | PASS |
| 05 | compatibility | phase03b-opening.spec.ts:57 — explicit text-only R02 and sender scope survive reload | PASS |
| 05 | compatibility | phase03b-social-route.spec.ts:4 — social route accepts separate permissions, opens optional Maya scenes and sends only scoped final facts | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:63 — delayed issue stays pending with a recorded review and no R04 | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:75 — refused issue offers a narrow review without inventing an export | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:87 — corrupted delivery exposes its actual status, quarantines the file and records correction request | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:107 — valid K02 with unavailable role card reaches the narrower unknown-status ending | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:129 — Archive can be accepted while Messages is declined and public research remains reachable | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:159 — second tab is stopped on a stale save and can download before an explicit reload | PASS |
| 05 | compatibility | phase03c-recovery.spec.ts:194 — same-tab reload replays an interrupted pending save against the exact stored revision | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:18 — recovered Photos, metadata and image viewer work at 320px | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:18 — recovered Photos, metadata and image viewer work at 375px | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:18 — recovered Photos, metadata and image viewer work at 390px | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:18 — recovered Photos, metadata and image viewer work at 430px | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:77 — mailboxes, private source links, contact threads and saved observations stay scoped | PASS |
| 05 | compatibility | phase04-mirror.spec.ts:116 — locked text is excluded from search and password entry fits a reduced visual viewport | PASS |
| 06 | compatibility | phase04-mirror.spec.ts:133 — Daniel home, conversation navigation and device exit use the existing phone shell | PASS |
| 06 | compatibility | phase05-media.spec.ts:23 — all six PNGs render in their own albums without requesting locked pixels or verifying them | PASS |
| 06 | compatibility | phase05-media.spec.ts:81 — unavailable full image has retry and caption fallback without losing album navigation | PASS |
| 06 | compatibility | phase05-media.spec.ts:96 — Sophie portrait loads and uses initial fallback when its asset is unavailable | PASS |
| 06 | compatibility | phone-continuity.spec.ts:6 — Home keeps Maps and Contacts in place, hides early Archive, and a first reply can be sent | PASS |
| 06 | compatibility | phone-continuity.spec.ts:31 — Sophie's supplied dinner photo is an incoming image that opens full screen | PASS |
| 06 | compatibility | phone-first-v4.spec.ts:4 — fresh opening collects identity inside the Sophie chat and preserves explicit Sends and authored photo timing | PASS |
| 06 | compatibility | phone-first-v4.spec.ts:36 — premium dialogue preserves every embedded player Send and resumes after reload | PASS |
| 06 | compatibility | phone-first-v4.spec.ts:53 — the player can withhold a stored codename and no Sophie message reveals it | PASS |
| 06 | compatibility | phone-first-v4.spec.ts:62 — codename disclosure is optional and requires a chosen reply and explicit Send | PASS |
| 06 | compatibility | phone-interaction.spec.ts:5 — group notifications overlay another app, swipe away and open the joined thread | PASS |
| 06 | compatibility | phone-interaction.spec.ts:31 — old Sophie note stays hidden and ordinary player photos retain the full-size viewer | PASS |
| 06 | compatibility | phone-interaction.spec.ts:53 — typing uses an avatar and dots and received messages notify above the active chat | PASS |
| 06 | compatibility | phone-polish.spec.ts:19 — phone lock, two home pages and app navigation at 390x844 | PASS |
| 06 | compatibility | phone-polish.spec.ts:71 — phone presentation remains usable at 320x568 | PASS |
| 06 | compatibility | phone-polish.spec.ts:71 — phone presentation remains usable at 1280x900 | PASS |
| 06 | compatibility | phone-settings.spec.ts:4 — phone settings persist, contacts and photos follow discovery, and confirmed restart preserves preferences | PASS |
| 06 | compatibility | progressive-recovery.spec.ts:4 — partial snapshot distinguishes readable fragments, passwords and unavailable keys | PASS |
| 06 | compatibility | scene-message-markers.spec.ts:5 — FINAL FIND DANIEL keeps one Sophie scene marker across actors, Send, typing, reopen and reload | PASS |
| 06 | compatibility | scene-message-markers.spec.ts:42 — Sophie history retains separate markers for first contact and the actual private scene | PASS |
| 06 | compatibility | scene-v7-dialogue-corrections.spec.ts:10 — Sophie describes the photo, unnamed starred entry and group without naming its members | PASS |
| 06 | compatibility | scene-v7.spec.ts:6 — V7 identity onboarding: Mr. | PASS |
| 06 | compatibility | scene-v7.spec.ts:6 — V7 identity onboarding: Ms. | PASS |
| 06 | compatibility | scene02-group.spec.ts:30 — replacement group begins at the new script and keeps premium sub-replies behind Send across reload | PASS |
| 06 | compatibility | scene02-group.spec.ts:56 — Sophie stays offline during the private-to-group conflict and returns only at the authored beat | PASS |
| 07 | compatibility | scene02-group.spec.ts:75 — previous three-line group save is replaced from the beginning once without losing Sophie private history | PASS |
| 07 | compatibility | scene02-handoff.spec.ts:34 — whole Scene 01 → all 13 group choices → Lucas leaves → delayed Hey, with no automatic chat opening or forced scroll | PASS |
| 07 | compatibility | scene02-handoff.spec.ts:107 — refresh during the 5.5-second handoff retains the deadline and delivers the private message once, with manual chat opening | PASS |
| 07 | compatibility | scene02-handoff.spec.ts:136 — an older save stopped after 08D receives only its missing reaction and continues at choice 09 | PASS |
| 07 | compatibility | scene02-handoff.spec.ts:153 — premium last words and support retain each embedded Send and Lucas still leaves | PASS |
| 07 | compatibility | scene03-private.spec.ts:40 — all nineteen private choices preserve canonical disclosures, explicit Send and the authored ending without MIRROR | PASS |
| 07 | compatibility | scene03-private.spec.ts:87 — draft selection, queue pause, premium effect and progress survive leaving the chat and reload | PASS |
| 07 | compatibility | scene03-private.spec.ts:126 — reading older private messages preserves scroll position and shows the new-message indicator | PASS |
| 07 | compatibility | scene03-private.spec.ts:143 — old opened-Hey saves begin the full script once without replaying the notification or activation | PASS |
| 07 | compatibility | scene03-private.spec.ts:155 — final premium branch requires both authored follow-up Sends and ends offline once | PASS |
| 07 | compatibility | scene04-final.spec.ts:11 — Scene 04 full manual route: article, skipped optional group, index choices, final Sophie and deliberate Scene 05 entry | PASS |
| 07 | compatibility | scene04-final.spec.ts:81 — Scene 04 optional group plays once and returns to the correct Sophie decision | PASS |
| 07 | compatibility | scene04-final.spec.ts:93 — Scene 04 index selection survives reload; Archive selections create separately labelled sources without player bubbles | PASS |
| 07 | compatibility | scene05-final.spec.ts:22 — Scene 05 manual entry, zero bookmarks, every core gate reload, uncertainty and unavailable Scene 06 at 320px | PASS |
| 07 | compatibility | scene05-final.spec.ts:41 — Scene 05 form retains unsent draft; explicit Review and Send produce one exact public receipt | PASS |
| 07 | compatibility | scene05-final.spec.ts:56 — Scene 05 Sophie and group preserve independent drafts, require Send and finish without restoring Lucas | PASS |
| 07 | compatibility | scene05-final.spec.ts:78 — Scene 05 obsolete blocking removal and source preservation with keyboard at 375px | PASS |
| 07 | compatibility | scene05-final.spec.ts:78 — Scene 05 obsolete blocking removal and source preservation with keyboard at 430px | PASS |
| 07 | compatibility | scene05-final.spec.ts:94 — Scene 05 group typing reload pauses before delivery until manually reopened | PASS |
| 07 | compatibility | scene06-final.spec.ts:18 — Scene 06 public pages, acknowledgments, retry and private completion with reload at 320px | PASS |
| 07 | compatibility | scene06-final.spec.ts:18 — Scene 06 public pages, acknowledgments, retry and private completion with reload at 375px | PASS |
| 07 | compatibility | scene06-final.spec.ts:18 — Scene 06 public pages, acknowledgments, retry and private completion with reload at 430px | PASS |
| 07 | compatibility | scene06-final.spec.ts:27 — Scene 06 receipt a notification, manual inbox, draft reload and actual Send | PASS |
| 07 | compatibility | scene06-final.spec.ts:27 — Scene 06 receipt b notification, manual inbox, draft reload and actual Send | PASS |
| 07 | compatibility | scene06-final.spec.ts:27 — Scene 06 receipt c notification, manual inbox, draft reload and actual Send | PASS |
| 08 | compatibility | scene06-final.spec.ts:32 — Scene 06 new form saves unsent draft, sends once and creates no prior-request reply | PASS |
| 08 | compatibility | scene06-final.spec.ts:35 — Scene 06 Sophie selected draft resumes and each human reply requires Send | PASS |
| 08 | compatibility | scene0607-email.spec.ts:18 — fictional Email requires a delivered publisher request: false | PASS |
| 08 | compatibility | scene0607-email.spec.ts:18 — fictional Email requires a delivered publisher request: true | PASS |
| 08 | compatibility | scene0607-email.spec.ts:35 — email opens the public register in Browser and Desk in Messages without sending | PASS |
| 08 | compatibility | scene0607-email.spec.ts:51 — the register alone saves a private finding and activates the byline | PASS |
| 08 | compatibility | scene0607-email.spec.ts:64 — article author profile opens the fictional professional composer in Messages | PASS |
| 08 | compatibility | scene09-final.spec.ts:16 — Scene 09 manual entry and no-inquiry mainline with explicit reads, retry, reload at 320px | PASS |
| 08 | compatibility | scene09-final.spec.ts:16 — Scene 09 manual entry and no-inquiry mainline with explicit reads, retry, reload at 375px | PASS |
| 08 | compatibility | scene09-final.spec.ts:16 — Scene 09 manual entry and no-inquiry mainline with explicit reads, retry, reload at 430px | PASS |
| 08 | compatibility | scene09-final.spec.ts:20 — Scene 09 C11 0: unsent draft, review, exact Send, notification and matching role follow-up | PASS |
| 08 | compatibility | scene09-final.spec.ts:20 — Scene 09 C11 1: unsent draft, review, exact Send, notification and matching role follow-up | PASS |
| 08 | compatibility | scene09-final.spec.ts:20 — Scene 09 C11 2: unsent draft, review, exact Send, notification and matching role follow-up | PASS |
| 08 | compatibility | scene09-final.spec.ts:23 — Scene 09 Sophie draft reload, declined private update and ask-first group receipt | PASS |
| 08 | compatibility | scene09-final.spec.ts:27 — Scene 09 eligible Nora remains in the existing professional inbox with an independent civic token | PASS |
| 08 | compatibility | scene10-final.spec.ts:25 — Scene 10 zero-Send journey: explicit sources, reference, tap puzzle, private Save and reload 320px | PASS |
| 08 | compatibility | scene10-final.spec.ts:25 — Scene 10 zero-Send journey: explicit sources, reference, tap puzzle, private Save and reload 375px | PASS |
| 08 | compatibility | scene10-final.spec.ts:25 — Scene 10 zero-Send journey: explicit sources, reference, tap puzzle, private Save and reload 430px | PASS |
| 08 | compatibility | scene10-final.spec.ts:28 — Scene 10 C12 0: exact draft/review, independent receipt, delayed notice and manual inbox 320px | PASS |
| 08 | compatibility | scene10-final.spec.ts:28 — Scene 10 C12 1: exact draft/review, independent receipt, delayed notice and manual inbox 375px | PASS |
| 08 | compatibility | scene10-final.spec.ts:28 — Scene 10 C12 2: exact draft/review, independent receipt, delayed notice and manual inbox 430px | PASS |
| 08 | compatibility | scene10-final.spec.ts:31 — Scene 10 human threads: Sophie draft/decline, group two-step Send, actual boundary 320px | PASS |
| 08 | compatibility | scene10-final.spec.ts:31 — Scene 10 human threads: Sophie draft/decline, group two-step Send, actual boundary 375px | PASS |
| 08 | compatibility | scene10-final.spec.ts:31 — Scene 10 human threads: Sophie draft/decline, group two-step Send, actual boundary 430px | PASS |
| 08 | compatibility | scene10-final.spec.ts:34 — Scene 10 prior professional Nora route opens scoped callback with no phone contact | PASS |
| 09 | compatibility | scene10-final.spec.ts:39 — Scene 10 native drag records only the supported link; keyboard/tap remains available | PASS |
| 09 | compatibility | scene4-replay.spec.ts:7 — Play from this scene promotes an old Scene 4 checkpoint before Unknown arrives | PASS |
| 09 | compatibility | social-opening.spec.ts:3 — a delayed invitation resumes as a distrustful group, preserves departures, and returns to Sophie privately | PASS |
| 09 | compatibility | sophie-assessment-layout.spec.ts:42 — Damaged external fragment stays readable at 320px | PASS |
| 09 | compatibility | sophie-assessment-layout.spec.ts:42 — Damaged external fragment stays readable at 375px | PASS |
| 09 | compatibility | sophie-assessment-layout.spec.ts:42 — Damaged external fragment stays readable at 390px | PASS |
| 09 | compatibility | sophie-assessment-layout.spec.ts:42 — Damaged external fragment stays readable at 430px | PASS |
| 09 | compatibility | sophie-opening.spec.ts:5 — Sophie contacts the player, Daniel note unlocks a read-only mirror and leads to the missing entry | PASS |
| 09 | compatibility | sophie-optional-locks.spec.ts:4 — Daniel Notes and Gallery are partly public and locked item passwords persist | PASS |
| 09 | compatibility | sophie-resume.spec.ts:4 — 320px opening resumes pending messages and preserves legacy data | PASS |
| 09 | compatibility | sophie-resume.spec.ts:27 — reduced motion reveals authored messages without choosing a player response | PASS |
| 09 | compatibility | source-investigations.spec.ts:18 — Scenes 07–08 manual mainline, explicit inspections and private completion at 320px | PASS |
| 09 | compatibility | source-investigations.spec.ts:18 — Scenes 07–08 manual mainline, explicit inspections and private completion at 375px | PASS |
| 09 | compatibility | source-investigations.spec.ts:18 — Scenes 07–08 manual mainline, explicit inspections and private completion at 430px | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 7 inquiry 0 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 7 inquiry 1 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 7 inquiry 2 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 8 inquiry 0 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 8 inquiry 1 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:21 — Scene 8 inquiry 2 reviewed Send, notification, reload and follow-up | PASS |
| 09 | compatibility | source-investigations.spec.ts:24 — Scene 7 existing Sophie thread preserves selected draft and scoped replies | PASS |
| 09 | compatibility | source-investigations.spec.ts:24 — Scene 8 existing Sophie thread preserves selected draft and scoped replies | PASS |
| 09 | compatibility | trace-board-placement.spec.ts:7 — the board appears inside installed TRACE rather than on the phone home | PASS |
| 09 | compatibility | trace-bridge-v3.spec.ts:15 — an installed update replaces the unanswered old Unknown preview from the reported checkpoint | PASS |
| 09 | compatibility | trace-bridge-v3.spec.ts:27 — V3 bridge keeps agency through deferral, simulated install, field comparison and the first sent report | PASS |
| 10 | compatibility | trace-installation.spec.ts:20 — TRACE installation resumes after reload and starts the next conversation without a scene button | PASS |
| 10 | compatibility | trace-recovery-preview.spec.ts:10 — TRACE Recovery preview plays real missions in compatibility QA | PASS |
| 10 | compatibility | trace2.spec.ts:12 — Bulletin Home widget stays empty until Sophie delivers the authored link, then survives restart | PASS |
| 10 | compatibility | trace2.spec.ts:43 — TRACE scan, findings, vault, replay and chapter boundaries at 320px | PASS |
| 10 | compatibility | trace2.spec.ts:43 — TRACE scan, findings, vault, replay and chapter boundaries at 430px | PASS |
| 10 | compatibility | trace2.spec.ts:108 — already-read entry opens Tracker from its attachment, reduced motion keeps Send and source gates | PASS |
| 10 | compatibility | ui01.spec.ts:16 — home, inbox, themes, explicit send, persistence and rendered screenshots | PASS |
| 10 | compatibility | ui01.spec.ts:70 — layout at 320x720 | PASS |
| 10 | compatibility | ui01.spec.ts:70 — layout at 375x812 | PASS |
| 10 | compatibility | ui01.spec.ts:70 — layout at 430x932 | PASS |
| 10 | compatibility | ui01.spec.ts:83 — desktop browser navigation remains contained | PASS |
| 10 | compatibility | ui02.spec.ts:4 — Messages keeps Bulletin correspondence private and filters its own inbox | PASS |
| 10 | compatibility | v4-s30.spec.ts:5 — earlier saved source data stays stored while the old transcript and note photo are replaced | PASS |
| 10 | compatibility | v4-s30.spec.ts:23 — declining the group persists and voluntary acceptance plays the warning before explicit JOIN GROUP | PASS |
| 10 | compatibility | version-history-conversation.spec.ts:11 — Unknown origin: notification, explicit bridge Sends, cancel, installation reload and manual reference entry | PASS |
| 10 | compatibility | version-history-conversation.spec.ts:56 — Version History source investigation, chat drafts, browser receipt and manual handoff at 320px | PASS |
| 10 | compatibility | version-history-conversation.spec.ts:56 — Version History source investigation, chat drafts, browser receipt and manual handoff at 430px | PASS |
| 10 | compatibility | version-history-conversation.spec.ts:111 — new dialogue: flexible source discussions, explicit Send, reload and Scene 6 | PASS |
| 10 | compatibility | version-history-conversation.spec.ts:138 — new optional conversations require Send and stay recipient scoped | PASS |
| 10 | compatibility | version-history-media.spec.ts:9 — Sophie supplied photograph, legacy photo path and Back restore the actual chat | PASS |
