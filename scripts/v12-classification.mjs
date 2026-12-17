// Classification is conservative: path alone never approves runtime content.
export const classifications = new Set(['PUBLIC','PRIVATE','SHARED','EXCLUDED','UNCLASSIFIED'])
const reviewedStyles=new Map([
 ['src/App.css','4b8eb637e5bb2c5f9cd1e8d98015a97bb540227cb755ae212a3fb8867b1eb18f'],
 ['src/ui/contact-export-viewer.css','4e06b401483a50547b377dbf588aafe8c945f396428e963e954608ad876d2bde'],
 ['src/ui/ios-overhaul.css','9bd82b3b96e54517d3c945dc86429007828d0aca83051386fb9a16338765b8ab'],
 ['src/ui/main-menu.css','376dd8b081dd7095d43318264ae249cccc8dbb1dd914e0ca5d5ff31993901c68'],
 ['src/ui/maps-bulletin.css','fd9ebed5d216caf79e9250053e683aa898ff115b0ce69233bb8bde931ff0d593'],
 ['src/ui/master-case-file.css','c43e42b63f365d58ac280fb28b2774411c7fe111ec9b7f74b86e2f980a36a482'],
 ['src/ui/master-trace-workspace.css','c84a153d372845607d524c981d475279b4f7a86a954404cf3f5343025b7117aa'],
 ['src/ui/mirror.css','732f26e01a8b8b053e162940faddee2e93f32d366d879689eb8cb8baebc28210'],
 ['src/ui/opening.css','da6d575f12dcbb8f0e39a25e28836868cf7a0c008c95b6432435e63fc1a8b72e'],
 ['src/ui/phone-call.css','da4c50d4c5cb0c9389b03a0610ac2db1d578ebb9522d3cf1debc0cef76debe2a'],
 ['src/ui/phone-interaction.css','bc57af775291e50057fdd9689688fefc3026a54a9ec5cb2b5e49945c4f5aa7c0'],
 ['src/ui/phone-polish.css','8ad2d5c1fe1fcccbd8e74c763c244f186a088e155fee3cc5912020e392fbace7'],
 ['src/ui/public-story.css','4f7670e37f2b5599fc6a62ccdaee1fb23138e53775f9bfd32918f6301ba76a5a'],
 ['src/ui/trace-app.css','dab25a0409f477f79f086bdae5e58f8f3334d5e941318baf0b9c1cffcc184181'],
 ['src/ui/trace-recovery-puzzle.css','ef9d35ca78ae09085bcdded8ca5a06e77be3d5960ad4132f41517efd5324768e'],
 ['src/ui/v11-trace.css','715393efe3484f987c016fdb2735ab59be8d7c2a65d43e207b917b990ea82425'],
 ['src/ui/scene-markers.css','7246860134eb06ca53bde3ac3a166c09deaf7080543046e7dcf9d0400180ad03'],
 ['src/ui/phone-history.css','9b3535fd116fd4f709abacfaedebbc0778fd24c911bb2193261d0fd6fd559044'],
 ['src/ui/npc-photo-message.css','f9378fe6ed6efe1d899117a57f36f4bfbb73d2a403380dea1b046299524d04b9'],
 ['src/ui/private-chat-timeline.css','e87676de44eba036682ce1c644b377ecc08b5c615e35e3ea296794b1ea205910'],
 ['src/ui/inventory-sheet.css','2bd368802ea16da471b7183a710dcee590306e3c3b5de7fa41498ac9b2c3aad2'],
 ['src/ui/guidance-dot.css','302253734f5c61ad64040bd25ba55aa3c71b114f9ca5b18c1b6cfa6591d0f0b7'],
 ['src/ui/recovery-sequence.css','aa6854f54751f62b5991cb7e37115ccfb0d16cc7bb044af4a76163de185cde35'],
 ['src/admin/admin.css','85f385113a60651f3d25bd15c24592fccb15879a9f234e4062cf62f4b49ef894'],
 ['src/ui/bulletin-widget.css','2a1ac230b2149e4a8ad7575bac8f00e3c9db933010c11dcde3bb25a07d04d390'],
 ['src/ui/trace-installation.css','67384fcd8be5e58e6ccc2905d368f107eb9a95ebdec79ef8276e10fcc7082193'],
 ['src/ui/scene10-media.css','4c6c973eaafb7eef4896417403f7e0c0f649a427b4b1f6d2fede15f965856ffa'],
 ['src/ui/master-timeline.css','302f62da54f7e4d20e0546f4c2066c87059e34a37584690ded353bca8d9a45fa'],
 ['src/ui/master-scene08.css','4bb80b3ba55799f34d31a470ebedb1e28d4710daa9744d66381d02c65c50d7ed'],
 ['src/ui/chapter1.css','6a097bf87c4e6f39437eb5f3932b671ac88972a4c704f70d22e9840c1ac10b97'],
 ['src/ui/chat-profile.css','fbf89542846d3980ce44161f10586900d348427ffefbed1517e92e9064158395'],
 ['src/ui/version-history.css','0c51cddb32a41c258d36a91f3bc61cae9829221c5dc3207d3dadf32df6786a9b'],
 ['src/ui/master-scene10-inventory.css','66a2c2d2ad3591bef8184a7e1eb9d4713b1ccfbdb3d21d7a95e169d0a65099c2'],
 ['src/ui/opening-v4.css','d310d7e994d9aab94adcdad771374c223506f4b181072e9364251688da32c4ef'],
 ['src/ui/settings-polish.css','64600336d33800a48660f287e09b09d8b1bdeead0af86556bb56e4d3f81b8222'],
])
const reviewedUtilities=new Map([
 ['src/backend/syncJournal.ts','fe2abc3c8908e9d4b078830ede803ec3f17de9425d047d1938693e945bfdbeb9'],
 ['src/game/storyTimer.ts','d5a82020486d5f288344ae1ea01d028ad54183cceec832b04e9b4e99e82cdb60'],
 ['src/game/npcDelivery.ts','4c576841d0c7982b648fae46b0b718666fc79c4f56ce4350d06c1f713bebedd0'],
 ['src/game/storyDate.ts','fdb1ecd68c7fc1abfd2c1aaa37cf1ba4ee2d942ea03d72bb69137a39b1492654'],
 ['src/game/playtest.ts','5dafda04deee61d8a1ee2e9bc3a8889d62a820bb8eaa1ec5978a17a9413f0a5f'],
])
const reviewedSharedLeaves = new Map([
 ["src/ui/CallMusicBed.tsx",["957283e3a56aae78b26a0891d08856753de93ac281caf1e8f5ceef55a195bfd2","Volume control with caller-supplied file. Audio element suppressed in public mode."]],
 ["src/ui/Chapter3V13Document.tsx",["ddd9533e712ea694faccec0915596e66052f8b1dfb7537050e236885af58b357","Generic portal and close controls. Document text comes from separately gated registry, never inline."]],
 ["src/ui/CharacterAvatar.tsx",["4fd66a2068bf4a57786de77596ecf8ff7926c4826ecd9882af6318254eaa697d","Fingerprint icon, fallback and image rendering from separately classified character registry."]],
 ["src/ui/ChatPhotoViewer.tsx",["b2442c05ac0dbc4b83cd674a011127dc256d6f4080ce09d96a287d8ea6ff22dc","Focus trap, pan and zoom over supplied children or chatPhotoSource. No embedded photo."]],
 ["src/ui/GuidanceDot.tsx",["35665a35702dd6eaf66c19cfa78766ebceb27559f76ce08da0720c4642b78d80","Read-only matching of guidance target and motion preference."]],
 ["src/ui/NpcPhotoMessage.tsx",["660816d385925947e0d3782bd2ea63cdcc0a37982028eb923eac23c6b138e584","Photo button and retry fallback use supplied image props only."]],
 ["src/ui/UnknownTypingBubble.tsx",["79f3ef0823a7f435188bb823207e5169ef867ae45242fe4221bd80ff57ff186e","Typing dots and existing identity selector only. No caller identity data embedded."]],
 ["src/ui/useTraceScan.ts",["412f3ad8be331d0542095dea2965bc04d40524c157e029120a57feff9fa18201","Chapter 1 visibility and elapsed timer checkpoints only. No narrative, paid grant or QA entry."]],
 ["src/backend/syncJournal.ts", ["1fe693a5dad028b0445eb01387b37262fea0f71d9090febcf292a1056f0cc692", "Account-scoped IDB staging, retry identity and revision checks over opaque snapshots."]],
 ["src/platform/stories.ts", ["a0f4f7a06d8e53295473f1bd77b9d4a2fb612ca9450ffcb4b22d55d9168e7907", "Safe Episode 1 premise and catalog, poster reference and account-scoped key helper only."]],
 ["src/backend/accountScope.ts", ["d7ff6892c82bcf483f56d63b7ed760716d56c5d3dfc3a7c60b296e34f6c8e5c6", "In-memory owner binding and key separation with no embedded credentials or payloads."]],
 ["src/backend/chapterAccess.ts", ["ae2dc7b01da2a4b884a449dc393bdca002bb12a132a7f4e26109806f087ffd11", "Empty React context for entitlement display only."]],
 ["src/ui/supportLink.ts", ["254b30e1d872bee63ccb0a5055160c8fdcb10f80c76de49cc06c059f6abcf03b", "Encodes a manually reviewed string and validates a supplied number. No embedded recipient or transmission."]],
 ['src/ui/chatGrouping.ts', ['ad6d6bf78c83f0cce6b036d5d87fab89d6b74b9dc9e84f7ad3d6b2e19e0d2559', 'Groups adjacent sender values and returns presentation classes.']],
 ['src/ui/useCallSubtitleReady.ts', ['740d7695f99091fcfcd7a4083582f3d411388c632be0c1413055dae309fce1e5', 'React clock updates for caller-supplied subtitle timestamps. Later-scene import is type-only.']],
 ['src/ui/usePhoneBack.ts', ['21ea26ef43f1fef8c29da99839a8f5862da030ca7d8218ef4843714671f71bc2', 'React hook stack for Back handlers.']],
 ['src/ui/SceneStartMarker.tsx', ['8330b8f069ecfec3e807112876f53485c60e7b579be80638f1a5ccef7f841448', 'Renders NEW MESSAGE and caller-provided labels. Only local runtime import is the reviewed marker stylesheet.']],
 ['src/ui/usePacedSceneLines.ts', ['a34068811abffcf13224febbe4f2f653d281df148a3a235b0c32caf1c2f39643', 'React timer and scrolling for caller-provided lines.']],
 ['src/ui/useAppearance.ts', ['3d6b28ccbe19a8adb4f05c7a482f5753f8a4b6730652e95542d3743c6f18ca31', 'React and browser APIs for storing display theme preference.']],
 ['src/game/menuPreferences.ts', ['0b6198f77b2ccb8ab70608cebd080388eeb3465dd24d359305e15ca5ea2fa060', 'Local display and pacing preferences with no imports.']],
 ['src/backend/sameJson.ts', ['0d5da0fb29c5b84fdf22c9ea0efba6cbf06922a2ad6f20a15d9c7613196a2b25', 'Canonicalizes caller-provided JSON object key order for comparison.']],
 ['src/backend/resilientAuthFetch.ts', ['23d065450816fff6700c3ca59a69c6ccb7b37ae553d4dae422f60db8fb4f757d', 'Wraps caller-provided fetch with rate-limit handling for the configured origin token refresh.']],
 ['src/backend/config.ts', ['2cd29e1739fb0462bdf73dbddb46c745ca73ae2593ab0a58c6a00e45ecba53f3', 'Validates supplied browser backend settings and rejects privileged keys. Contains no configured keys.']],
])
const reviewedPublicSubstitutes = new Map([
 ['src/content/chatScenes.public.ts',['2d2747da22e88669ef4c76b5e9cd3e8dc816a36723fddfee1eaaab6ae559f5bf','Episode 1 event-to-scene lookup and legacy ID normalization only. The ch02_scene05_version_history identifier belongs to the historical Chapter 1 path.']],
 ["index.html", ["37e7ac6245aa25d0af328d19cc5282c352b96ef626de006dd8d1723459161dbc", "Platform metadata and mount only. Dependencies have separate release checks."]],
 ["src/backend/resilientAuthFetch.ts", ["23d065450816fff6700c3ca59a69c6ccb7b37ae553d4dae422f60db8fb4f757d", "Wraps fetch with bounded same-origin token refresh retry delay. No embedded secret."]],
 ["src/main.public.tsx", ["88458fe5f449760a75a41f02f98d57fdafede02143ff93451483ebe24f8cdd04", "Mounts the account gate in StrictMode. Game content stays in a separate lazy import."]],
 ["src/platform/Library.tsx", ["839f990f39ca58c5a952e007d5609320e9e14f79c7eea3c23f1ffc3840053aa6", "Catalog UI and two non-interactive slots. Reads safe metadata and position from props."]],
 ["src/platform/library.css", ["3f295d2fd39944bffcce3183964d1d8bdb73fc67a1df7061d268b87f2a408114", "Catalog presentation only. No external resources or story copy."]],
 ["src/account.css", ["99291fbbd10c3e5f7147fd336d1352890313c3ad2a4c0608dd6bf9858c7b52a8", "Account styling. Only resource is the existing investigation room poster."]],
 ["src/Account.tsx", ["5a10fd2077af204a1368838bcebed5c8b0f9196f21c2f107d9f4a3f0e167dc4a", "Google PKCE, scoped session, own profile RPC and owner restore. No privileged key or embedded chapter content. Lazy dependencies require independent review."]],
 ['src/game/fixture.public.ts', ['b060020155a6e328eb7a8ee58e4d08a0a63e7767bf2d7112c2a5a3f9dfdc051c', 'Empty choices and empty line function for the excluded development conversation.']],
 ['src/content/digitalArchive.public.ts', ['f652f1cfbc34b391aa9dc5b84d2bd1ac36726c2380905759499e3ba513c56e44', 'Type-only historical schema and empty recovered conversation and note collections.']],
 ['src/game/PrivateChapterAccess.public.ts', ['b9440b3f0e9b2a178eba54a5a1b1eb4b674ff38514e5311deee5f7e82bd1b95d', 'Type-only imports and inert access functions. Invalid later state is rejected.']],
 ['src/game/chapter2ContentRegistry.public.ts', ['c032c47cc5d54ffa6eee29f292ff25d7fa06c9d135b1e5ca41775c39d8264466', 'Empty Episode 02 dialogue, evidence, media and options. No runtime imports.']],
 ['src/game/chapterContentRegistry.public.ts', ['02c5b6b698afd1e104b004c87f56b5ebe77ce794a46b61774e690a319c9ea6b6', 'Type-only screenplay import and empty Episode 03–05 registries.']],
 ['src/content/e01Phase03b.public.ts', ['fd0381b157eb3ac86f2ef80f73a73fd258173c60cfccfd5c92d42f073b492c5c', 'Empty historical text, dialogue, evidence and choice exports.']],
 ['src/ui/PrivateChapterScreens.public.tsx', ['ef4c7a48981b6541e2e7cec03aa6b2313b510dec092d0979d93df7ddff825fe3', 'Type-only references to private screen signatures. All runtime components render empty fragments.']],
 ['src/game/chapter2Warning.public.ts', ['7a6b36bc91c6a7f2cb1f6fec5868c2e8e25fed356cf4b4aa0e5eb73896908f05', 'Type-only save import, no-op chapter actions, and an explicit rejection of later episode state.']],
 ['src/game/chapter2WarningContent.public.ts', ['449845523b3414bf1b4b16f4c2c253219519a1c6d69e8a062d61b6b95dea9a0a', 'Returns no content and rejects installation before accepting any payload.']],
 ['src/content/e01Slice.public.ts', ['366149f4dd4d32461c5db54c1f8eb561d25f1b687066af33a9474ad5351cb400', 'Empty historical Bulletin collections and an unavailable notice.']],
 ['src/content/gcroExport.public.ts', ['8c8d6eed2e6b13765654e2d065d634a67c8af134a01abcb89afa343e899176a5', 'Empty export, no pages, and a verifier that always returns false.']],
 ['src/content/masterChapterMetadata.public.ts', ['e8f64c5b1afb2673b1d58dff10e9f3759a2f33559e4e28019a20ab74bd01b26b', 'Episode 01 titles and catalogue-only rows with empty later episode scene lists.']],
 ['src/content/scene10Final.public.ts', ['87a8b5b47529a6ac7bfda0803fef383ba1001f8e9cd2a320dadeb2464d234d13', 'Type-only import and empty historical investigation records.']],
 ['src/game/chapter2BoardContent.public.ts', ['e776061248522886f6fb66c4fe3a2aeed071b96186e2f23706cefe6278789c5f', 'Empty board entries and absent backup label.']],
 ['src/game/chapter2WarningRegistry.public.ts', ['a88d399e6961b9e22f849a6b7c0314b14de92b4d7cc5f0addde142dcf1e79243', 'Scene 11 registry exports only undefined.']],
 ['src/game/cipherIdentity.public.ts', ['acb37aab20dae82156baa5999a5c1365274119629d1bee405e565491abaa9e79', 'Episode 01 sender-to-alias logic only.']],
 ['src/ui/BulletinSlice.public.tsx', ['c95548e2a661538d7afa0661e492d5f8eb46d5e4d6af81e2811b5b949f87d179', 'Unavailable notice and Back button.']],
])
export function classifyReviewedShared(path,hash,publicModules,privateModules){
 const reviewedPublic = reviewedPublicSubstitutes.get(path)
 if(publicModules.has(path) && reviewedPublic?.[0]===hash)
  return {classification:'PUBLIC',reason:reviewedPublic[1],review:'CONTENT_INSPECTED'}
 if(publicModules.has(path) && path==='src/main.public.tsx' && hash==='1938c52a946bc44a2d838fc30d13a4dbb312fcf1cd274921025ca80235933d09')
  return {classification:'PUBLIC',reason:'Inspected entry mounts only the game. Its GameEntry dependency is reviewed independently.',review:'CONTENT_INSPECTED'}
 if(publicModules.has(path) && path==='src/content/laterStoryPhotos.public.ts' && hash==='14454d1c76e2a0c5e67142e1012837be0b0b1f83d0380409dba8285e49724397')
  return {classification:'PUBLIC',reason:'Inspected public substitute supplies an undefined photo with no attachment ID, source or description.',review:'CONTENT_INSPECTED'}
 if(path==='index.html' && hash==='7fc349e542bb9b611faf10a19c1846b6113fc5c156a279b16e78d91e375a996c' && publicModules.has(path))
  return {classification:'PUBLIC',reason:'Inspected HTML entry contains approved GREYHAVEN branding and the application entrypoint; referenced modules require independent review.',review:'CONTENT_INSPECTED'}
 if(!publicModules.has(path) || !privateModules.has(path))return undefined
 const reviewedLeaf = reviewedSharedLeaves.get(path)
 if(reviewedLeaf?.[0]===hash)return {classification:'SHARED',reason:reviewedLeaf[1],review:'CONTENT_INSPECTED'}
 if(reviewedStyles.get(path)===hash)return {classification:'SHARED',reason:'Inspected stylesheet contains presentation rules without narrative or media; exact hash occurs in both observed build graphs.',review:'CONTENT_INSPECTED'}
 if(reviewedUtilities.get(path)===hash)return {classification:'SHARED',reason:'Inspected non-narrative utility; exact hash occurs in both observed build graphs.',review:'CONTENT_INSPECTED'}
 return undefined
}
export function classifyReviewedArtifact(path,hash,privateHash){
 if(path==='index.html' && hash==='036af8889156e72f174bd0aa1ac306cb86d5b6dbbd273147ac44fb1633c45f21')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_HTML',reason:'Reviewed TheArchive HTML mount, favicon and local script, preload and CSS references. Linked artifacts require separate approval.'}
 if(path==='assets/index-Devg2atP.css' && hash==='6eb8a31dfc16590b0de69ba0dcd1219fd61b2378f6e76533f29ce000f2a606d0')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_CSS',reason:'Inspected emitted stylesheet content declarations and asset URLs. Only UI counters, glyphs and two Greyhaven wallpapers are rendered or loaded. No CSS imports or attribute-generated text.'}
 if(path==='assets/web-B1A1uwmE.js' && hash==='d8a0891d7b162dce53c035ca6ca0738b8b1af5cf55dd3c774481793c8d804bb8')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_JS',reason:'Inspected full Capacitor web chunk. It contains browser visibility, resume/pause and language handling only. Its application chunk is reviewed separately.'}
 if(path==='assets/syncJournal-DmNH1XUb.js' && hash==='1248120ee1f2996aa56ee81a08edd4699ef8906fb3425725765c386373f74cad')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_JS',reason:'Inspected full IndexedDB sync journal chunk. It handles opaque save snapshots and checked revision acknowledgements with no embedded narrative, media or QA credentials.'}
 if(path==='index.html' && hash==='103522d30c10c0f096823376dad6e2e2e3a614da145faaf54220836710ee1c6b')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_HTML',reason:'Inspected the complete generated HTML. It has Greyhaven branding, an approved icon, the mount element and references to independently audited JavaScript and CSS.'}
 if(path==='index.html' && hash==='e03e2b8e5f4c3fd34c3f1ce057e1e7653ef5c2f7bb510924b3dc1ee51b3174c5')
  return {classification:'PUBLIC',review:'HASH_REVIEWED_HTML',reason:'Inspected generated HTML contains approved GREYHAVEN branding and references to independently audited CSS and JavaScript.'}
 if(path==='assets/AdminApp-DnGkiyWe.css' && hash==='b56ac46c412623d1627d954f3dd4c8fddc369e992e0e002f035bd037d0348fa5' && privateHash===hash)
  return {classification:'SHARED',review:'DUAL_BUILD_ARTIFACT',reason:'Inspected generated admin stylesheet contains only presentation rules; exact bytes occur in both observed build artifacts.'}
 return undefined
}
export function unauthorizedModules(modules, entries) {
  const byPath=new Map(entries.map(entry=>[entry.source,entry]))
  return modules.filter(source=>{
    const entry=byPath.get(source)
    return !entry || !['PUBLIC','SHARED'].includes(entry.classification)
  })
}
export function classifySource(path, text, dependencies) {
  if (/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(path) && dependencies.some(name => /^(?:vitest|@testing-library\/)/.test(name)))
    return { classification:'EXCLUDED', reason:'Test module imports Vitest or Testing Library; production module graph must exclude it.', review:'RULE_VERIFIED' }
  const screenplays = [
    ['src/content/chapter3Screenplay.ts', 'chapter3Screenplay', 3],
    ['src/content/chapter4Screenplay.ts', 'chapter4Screenplay', 4],
    ['src/content/chapter5Screenplay.ts', 'chapter5V11Finale', 5],
    ['src/content/chapter2FinalActsV13.ts', 'v13FinalActs', 2],
    ['src/content/chapter3ScreenplayV13.ts', 'chapter3V13Screenplay', 3],
    ['src/content/chapter4ScreenplayV13.ts', 'chapter4V13Screenplay', 4],
    ['src/content/chapter5ScreenplayV13.ts', 'chapter5V13Screenplay', 5],
  ]
  const match=screenplays.find(([file,symbol])=>file===path && text.includes(`export const ${symbol}`))
  if (match) return {classification:'PRIVATE',reason:`Authored Chapter ${match[2]} screenplay exports ${match[1]}; protected narrative.`,chapter:`chapter-${match[2]}`,review:'CONTENT_INSPECTED'}
  const protectedModules=[
    ['src/game/fixture.ts','This is a development conversation','Private development test conversation and choices.'],
    ['src/content/digitalArchive.ts','recovered-sophie-selfie.png','Historical recovered phone conversations, private photos and notes.'],
    ['src/game/chapter2Warning.ts','TA-V13-EP02-PRIVATE-START','Private Scene 11 runner and internal Episode 02 entry receipt.'],
    ['src/game/chapter2WarningContent.ts','installChapter2Warning','Private Scene 11 content parser and installer.'],
    ['src/ui/main-menu-private.css','/media/chapter-03-cover.png','Private Chapter 3 cover image reference and presentation.'],
    ['src/admin/AdminApp.tsx','greyhaven-admin-auth','Private administration frontend and MFA enrollment.'],
    ['src/content/laterStoryPhotos.ts','ch02_s12_noah_failed_coffee.png','Private later-episode photographs and attachment metadata.'],
    ['src/content/chapter3V13Documents.ts','chapter5V13Deliveries','V13 Case Files source includes protected Episode 03–05 evidence, recipients and reveal timing.'],
    ['src/ui/CinematicRescueMedia.tsx','ch05_s49_daniel_video_call_001','Private Episode 05 media filenames and playable call branches.'],
    ['docs/narrative/phase-02/assets/GCRO-EXP-20261008-041.txt','Reader: originating one-use request session only','Historical investigation release scoped to an originating request session; private compatibility record, not approved public Chapter 1 content.'],
    ['src/content/gcroExport.ts','gcroMaster','Exports the complete historical session-scoped GCRO record from a raw source; private compatibility content.'],
    ['src/content/chapter2Access.ts','accessNodes','Owner Chapter 2 access-arc conversation and choices.'],
    ['src/content/chapter2AccessMirror.ts','accessMirrorItems','Chapter 2 recovered MIRROR personal message and mail fragments.'],
    ['src/content/chapter2Continuation.ts','C2-DISCLOSED-PHONE-MIRROR','Chapter 2 continuation facts and character conversations.'],
    ['src/content/chapter2Discussion.ts','groupDiscussion','Chapter 2 group discussion and private backup capture.'],
    ['src/content/chapter2FinalActs.ts','finalActs','Chapter 2 final character conversations.'],
    ['src/content/chapter2Recovery.ts','otherCopy','Chapter 2 recovered export comparison conversation.'],
    ['src/content/chapter2Reunion.ts','reunionNodes','Chapter 2 reunion narrative graph.'],
    ['src/content/chapter2Warning.ts','chapter2Warning','Chapter 2 private warning dialogue.'],
    ['src/content/chapter3Voice.ts','chapter3VoiceScripts','Chapter 3 voice scripts and recovered voicemail narrative.'],
    ['src/content/chapter3VoiceScreenplay.ts','chapter3VoiceFinale','Chapter 3 voice finale and polished screenplay branches.'],
    ['src/content/recoveredAudio.ts','recoveredAudio','Chapter 2 recovered audio and transcript content.'],
    ['src/content/continuationSource.ts','continuationSource','Owner screenplay for the Chapter 2 continuation conversations.'],
    ['src/content/reunionSource.ts','reunionSource','Owner screenplay for the Chapter 2 reunion and interception.'],
    ['src/content/noraReunion.ts','reunionG01','Owner Chapter 2 reunion invitation and discussion opening.'],
    ['src/content/danielLife.ts','authoredLifeRecords','Chapter 2 Life in Fragments recovered device records.'],
    ['src/content/campaignEvidence.ts','chapter3Evidence','Later-chapter evidence and reveal descriptions.'],
    ['src/game/chapter2BoardContent.ts','TA-S20-LOCKED-REVISION','Chapter 2 evidence board contains later recovered records.'],
    ['src/game/chapter2ContentRegistry.ts','TA-S14-EARLIER-EXPORT','Chapter 2 registry exposes future TRACE records and dialogue.'],
    ['src/game/chapterContentRegistry.ts','chapter5Screenplay','Private campaign registry exports later screenplays and evidence.'],
    ['src/game/cipherIdentity.ts','TA-S37-IDENTITY','Later-scene identity gate and reveal are developer spoilers.'],
    ['src/game/chapter3.ts','TA-S37-IDENTITY','Chapter 3–5 engine includes the later identity reveal and private campaign registry.'],
    ['src/content/chatScenes.ts','chapter2Reunion','Historical scene registry imports Chapter 2 reunion and continuation content.'],
    ['src/content/masterChapterMetadata.ts','Bring Him Home','Full campaign metadata exposes later chapter scene titles.'],
    ['src/ui/Chapter3Chat.tsx','chapter5Screenplay','Chapter 3–5 chat UI imports private campaign content and reveal logic.'],
    ['src/ui/Chapter3Trace.tsx','earliest available version of June Ellis','Chapter 3 TRACE screen embeds private revision descriptions.'],
    ['src/ui/Chapter3Voice.tsx','chapter3VoiceScripts','Chapter 3 voice-call UI imports later campaign scripts.'],
    ['src/ui/Chapter2ActChat.tsx','shareableFinaleEvidence','Chapter 2 finale chat UI imports private evidence and recovered media.'],
    ['src/ui/Chapter2TraceFinale.tsx','Updated export created','Chapter 2 TRACE finale includes private recovered export metadata.'],
    ['src/ui/Chapter2TraceRecovery.tsx','The newest copy isn’t necessarily','Chapter 2 recovery UI embeds recovered record fragments.'],
    ['src/ui/RecoveredAudioPlayer.tsx','recoveredAudio','Chapter 2 recovered-audio player imports private media transcript registry.'],
    ['src/content/e01Phase03b.ts','Cropped public row image attached','Historical Bulletin-route screenplay with early case-person evidence; not the approved current Chapter 1 route.'],
    ['src/content/e01Slice.ts','Escort: June Ellis → blank','Historical Bulletin-route investigation observations with early case-person evidence.'],
    ['src/content/continuationInvestigation.ts','index_history.part','Chapter 2 recovered investigation records and comparisons.'],
    ['src/ui/Phase03bRelease.tsx','gcroPages','Historical investigation UI exposes the private session-scoped GCRO record.'],
    ['src/ui/Phase03bScenes.tsx','Escort: June Ellis','Historical Bulletin-route UI exposes early case-person evidence.'],
    ['src/ui/BulletinSlice.tsx','June Ellis','Historical Bulletin-route UI exposes early case-person investigation material.'],
    ['src/game/chapter2Access.ts','accessMirrorItems','Private Chapter 2 access engine imports recovered MIRROR and conversation sources.'],
    ['src/game/chapter2Continuation.ts','investigationChoices','Private Chapter 2 continuation engine imports recovered records and choices.'],
    ['src/game/chapter2Discussion.ts','lucasBackup','Private Chapter 2 discussion engine uses later character and backup content.'],
    ['src/game/chapter2Finale.ts','finalActs','Private Chapter 2 finale engine uses later conversations and recovered audio.'],
    ['src/game/chapter2Recovery.ts','comparisonTurns','Private Chapter 2 recovery engine uses later export comparison content.'],
    ['src/game/chapter2Reunion.ts','reunionNodes','Private Chapter 2 reunion engine uses later dialogue and interception.'],
    ['src/ui/Chapter2Access.tsx','Chapter2Continuation','Private Chapter 2 access UI imports later investigation panels.'],
    ['src/ui/Chapter2Continuation.tsx','recoveryRecords','Private Chapter 2 continuation UI displays later recovered records.'],
    ['src/ui/Chapter2Reunion.tsx','mayaLucasInterception','Private Chapter 2 reunion UI imports later interception and conversation.'],
    ['src/ui/DanielLifePhone.tsx','lifeRecords','Private recovered-device UI imports Chapter 2 Life in Fragments records.'],
  ]
  const protectedModule=protectedModules.find(([file,marker])=>file===path&&text.includes(marker))
  if(protectedModule)return {classification:'PRIVATE',reason:protectedModule[2],review:'CONTENT_INSPECTED'}
  return undefined
}
