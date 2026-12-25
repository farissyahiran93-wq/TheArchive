/**
 * Central media registry (V3). One place that knows, for every piece of media in the game, where its file lives,
 * whether it may be loaded yet, how it falls back, and who may see it when. The narrative engine never reads files:
 * scenes reference media and calls by id, and this registry resolves those ids. To install final media, drop the file
 * at the listed path and change that entry's `status` — no scene or engine change (see docs/MEDIA_ASSET_REGISTRY.md).
 */
import { MEDIA, type AssetStatus, type MediaAsset } from './manifest';
import { CONVERSATIONS } from '../narrative/characters';
import { SCENES } from '../narrative';
import { mediaUrl } from '../platform';
import type { CallLine, CharacterId, CompiledScene, Node } from '../engine/types';
import type { GameState } from '../engine/runtime';

export type MediaStatus = AssetStatus;
export type Need = 'required' | 'recommended' | 'optional';

/**
 * Review/test builds only: `VITE_MEDIA_PROBE=all` treats every entry as available so the fallback paths can be exercised
 * against real, missing and broken files. Never set it for a release build.
 */
const PROBE = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_MEDIA_PROBE === 'all';
/** A placeholder is never requested from the network: it shows its text fallback without a 404. */
export const isAvailable = (status: MediaStatus) => status !== 'placeholder' || PROBE;
const pad = (n: number) => String(n).padStart(2, '0');

// ---------------------------------------------------------------- story images and voice notes
export const assetPath = (a: MediaAsset) => mediaUrl(a.src ?? `media/${a.filename ?? `${a.id}.${a.type === 'audio' ? 'mp3' : 'jpg'}`}`);
/** URL to load for a manifest asset, or null when it must use its fallback. */
export const assetUrl = (id: string): string | null => { const a = MEDIA[id]; return a && isAvailable(a.status) ? assetPath(a) : null; };

// ---------------------------------------------------------------- calls
export interface CallInfo { callId: string; nodeId: string; scene: string; conv: string; from: CharacterId; video: boolean; lines: CallLine[] }
/** Every scripted call in the compiled scenes, keyed by call id (14 in Chapters 1–5). */
export const CALLS: Record<string, CallInfo> = {};
/** Same calls keyed by node id (chat messages from a call carry `<nodeId>#<line>` ids). */
export const CALL_BY_NODE: Record<string, CallInfo> = {};

export interface CallMedia {
  /** Voice for the caller's lines (one file per line). */
  status: MediaStatus;
  /** Video calls: one clip per segment (the caller's lines between two player replies). */
  video?: { status: MediaStatus; poster?: MediaStatus; cues?: Record<number, number[]> };
}
/** Calls whose caller lines are recorded and shipped (V6; see V6_VOICE_PRODUCTION_TRACKER.md). Every other call stays a placeholder. */
const RECORDED_CALLS: Partial<Record<string, MediaStatus>> = { call1: 'final', isabel_call: 'final', margaret_night: 'final', margaret_cake: 'final', chloe_quiet: 'final', shaw_call: 'final', shaw_lock_call: 'final', shaw_logs: 'final', shaw_registration: 'final', shaw_interview: 'final', margaret_witness: 'final', nathan_truth: 'final', nathan_midnight: 'final', ryan_window: 'final' };
/** Video calls whose clips and poster are shipped (V7; see V7_VIDEO_PRODUCTION_TRACKER.md), with each segment's line start times. */
const RECORDED_VIDEO: Partial<Record<string, NonNullable<CallMedia['video']>>> = {
  ryan_window: { status: 'final', poster: 'final', cues: { 1: [0, 6.95], 2: [0, 10.3] } },
};
/** Production status of every call's recordings. Unrecorded calls stay placeholders (text-only calls work meanwhile). */
export const CALL_MEDIA: Record<string, CallMedia> = {};
/** Adds the calls in these scenes to CALLS, CALL_BY_NODE and CALL_MEDIA (a host that loads chapters later calls it again). */
export function indexCalls(scenes: readonly CompiledScene[]) {
  for (const sc of scenes) for (const n of [sc.nodes, ...sc.threads].flat() as Node[]) if (n.k === 'call') {
    const info = { callId: n.callId, nodeId: n.id, scene: sc.def.id, conv: n.conv, from: n.from, video: !!n.video, lines: n.lines };
    CALLS[n.callId] = info; CALL_BY_NODE[n.id] = info;
    const status = RECORDED_CALLS[n.callId] ?? 'placeholder';
    CALL_MEDIA[n.callId] = n.video ? { status, video: RECORDED_VIDEO[n.callId] ?? { status: 'placeholder', poster: 'placeholder' } } : { status };
  }
}
indexCalls(SCENES);

/** File for the n-th recorded caller line of a call (1-based, counting only the caller's lines, as in VOICE_RECORDING_SCRIPTS.md). */
export const callLinePath = (callId: string, n: number) => mediaUrl(`media/calls/${callId}/${callId}_${pad(n)}.mp3`);
/** File for line `j` of the reply that follows option `opt` at player line `i` (future interactive calls). */
export const callReplyPath = (callId: string, i: number, opt: string, j: number) => mediaUrl(`media/calls/${callId}/${callId}_${i}_${opt}_${pad(j + 1)}.mp3`);
/** Video clip for segment `seg` (1-based); after a branching reply, `opt` selects that option's clip. */
export const callVideoPath = (callId: string, seg: number, opt?: string) => mediaUrl(`media/calls/${callId}/${callId}_seg${seg}${opt ? `_${opt}` : ''}.mp4`);
export const callPosterPath = (callId: string) => mediaUrl(`media/calls/${callId}/${callId}_poster.jpg`);
export const callVoiceAvailable = (callId: string) => !!CALL_MEDIA[callId] && isAvailable(CALL_MEDIA[callId].status);
export const callVideoAvailable = (callId: string) => !!CALL_MEDIA[callId]?.video && isAvailable(CALL_MEDIA[callId].video!.status);
export const callPosterUrl = (callId: string) => (CALL_MEDIA[callId]?.video && isAvailable(CALL_MEDIA[callId].video!.poster ?? 'placeholder') ? callPosterPath(callId) : null);

// ---------------------------------------------------------------- avatars
export interface AvatarEntry {
  id: CharacterId; path: string; status: MediaStatus;
  /** CSS object-position for responsive circular crops of the approved portrait (e.g. '50% 30%'). */
  focus?: string;
  /** An older/younger appearance, shown only once the story has shown that person at that age. */
  then?: { path: string; status: MediaStatus; revealedBy: string };
  /** Object instead of a face (Emily: her face is first seen in the S17 roof-party photo). */
  object?: boolean;
}
const avatar = (id: CharacterId, extra: Partial<AvatarEntry> = {}): AvatarEntry => ({ id, path: `media/avatars/${id}.jpg`, status: 'placeholder', ...extra });
export const AVATARS: Partial<Record<CharacterId, AvatarEntry>> = {
  mia: avatar('mia', { status: 'final' }), chloe: avatar('chloe', { status: 'final', then: { path: 'media/avatars/chloe_then.jpg', status: 'final', revealedBy: 'ch02_s17_roof_party_photo' } }),
  isabel: avatar('isabel', { status: 'final' }), ryan: avatar('ryan', { status: 'final' }), ethan: avatar('ethan', { status: 'final' }),
  nathan: avatar('nathan', { status: 'final', then: { path: 'media/avatars/nathan_then.jpg', status: 'final', revealedBy: 'ch02_s17_roof_party_photo' } }),
  olivia: avatar('olivia', { status: 'final' }), shaw: avatar('shaw', { status: 'final' }),
  margaret: avatar('margaret', { status: 'final', then: { path: 'media/avatars/margaret_then.jpg', status: 'final', revealedBy: 'ch02_s17_roof_party_photo' } }),
  richard: avatar('richard', { status: 'final', then: { path: 'media/avatars/richard_then.jpg', status: 'final', revealedBy: 'ch02_s17_roof_party_photo' } }),
  emily: avatar('emily', { object: true, status: 'final', then: { path: 'media/avatars/emily_then.jpg', status: 'placeholder', revealedBy: 'ch02_s17_roof_party_photo' } }),
  system: avatar('system'),
};
/** Group chat icons (objects, never faces). */
export const GROUP_ICONS: Record<string, { path: string; status: MediaStatus }> = Object.fromEntries(
  Object.values(CONVERSATIONS).filter((c) => c.kind === 'group').map((c) => [c.id, { path: `media/groups/${c.id}.jpg`, status: 'final' as MediaStatus }]));

/**
 * Has the player met this character yet? A character is known once they are a contact or a member of any conversation
 * the player can see. Unknown characters are shown anonymously (no portrait, no name) so nothing is revealed early.
 */
export function isKnown(s: GameState | null | undefined, id: CharacterId): boolean {
  if (id === 'me' || id === 'system' || !s) return true;
  if (s.contacts.includes(id)) return true;
  return Object.entries(s.convs).some(([k, c]) => c.unlocked && CONVERSATIONS[k]?.members.includes(id));
}
export const avatarUrl = (s: GameState | null | undefined, id: CharacterId): string | null => {
  const e = AVATARS[id];
  return e && isKnown(s, id) && isAvailable(e.status) ? mediaUrl(e.path) : null;
};
/** The historical appearance, only after the media that first shows it has reached the player. */
export const avatarThenUrl = (s: GameState | null | undefined, id: CharacterId): string | null => {
  const t = AVATARS[id]?.then;
  return t && s?.media.includes(t.revealedBy) && isAvailable(t.status) ? mediaUrl(t.path) : null;
};
export const groupIconUrl = (convId: string): string | null => { const g = GROUP_ICONS[convId]; return g && isAvailable(g.status) ? mediaUrl(g.path) : null; };

// ---------------------------------------------------------------- sound effects
export const SFX: Record<'ring' | 'end' | 'message', { path: string; status: MediaStatus }> = {
  ring: { path: 'media/sfx/call_ring.mp3', status: 'final' },
  end: { path: 'media/sfx/call_end.mp3', status: 'final' },
  message: { path: 'media/sfx/msg_in.mp3', status: 'final' },
};
export const sfxUrl = (k: keyof typeof SFX) => (isAvailable(SFX[k].status) ? mediaUrl(SFX[k].path) : null);

// ---------------------------------------------------------------- the registry as data (docs + tests)
const P1 = new Set(['ch01_s07_storage_box_photo', 'ch01_s08_box_contents_photo', 'ch01_s10_unsent_letter', 'ch02_s13_gazette_clipping',
  'ch02_s17_richard_garden_photo', 'ch02_s17_roof_party_photo', 'ch02_s20_isabel_notebook_page', 'ch03_s23_chloe_statement', 'ch03_s23_ethan_statement',
  'ch04_s32_isabel_timeline', 'ch04_s33_alarm_printout', 'ch04_s34_contact_sheet', 'ch04_s34_frame_305', 'ch04_s34_frame_301', 'ch04_s40_frame_enlargement',
  'ch05_s46_letter_for_emily', 'isabel_call', 'shaw_call', 'shaw_lock_call', 'nathan_truth', 'margaret_witness', 'shaw_logs', 'shaw_registration', 'shaw_interview', 'nathan_midnight']);
const P3 = new Set(['ch01_s02_chloe_parcel_photo', 'ch01_s03_ryan_latte_photo', 'ch01_s06_chloe_sunset_photo', 'ch01_s06_ethan_dinner_photo',
  'ch02_s12_margaret_duchess_photo', 'ch02_s14_ryan_proposal_photo']);
export const needOf = (id: string): Need => (P1.has(id) ? 'required' : P3.has(id) ? 'optional' : 'recommended');
const CONDITIONAL: Record<string, string> = {
  ch02_s15_chloe_roof_photo: "only if the player accepted Chloe's roof plan in S15",
  ch02_s16_chloe_biscuit_photo: "only if S16's night conversation goes to Chloe",
  margaret_night: 'only if no romance route qualifies for the S16 night',
  ryan_window: 'only on the Ryan route (S28)',
  ch05_s50_exhibition_wall: "only if the player encouraged Chloe's exhibition (S47)",
};

export interface RegistryEntry {
  id: string; type: 'image' | 'voice-note' | 'call' | 'video-call' | 'avatar' | 'group-icon' | 'sfx';
  character: string; chapter?: number; scene?: number; path: string; trigger: string; need: Need; status: MediaStatus;
  transcript: string; fallback: string; gallery: boolean; replay: string; spoiler: string;
}
const where = (sceneId: string) => { const m = sceneId.match(/ch0(\d)_s(\d+)/)!; return { chapter: +m[1], scene: +m[2] }; };
function mediaNode(id: string): { scene: string; from: CharacterId; conv: string } | null {
  for (const sc of SCENES) for (const n of [sc.nodes, ...sc.threads].flat() as Node[]) if (n.k === 'msg' && n.media === id) return { scene: sc.def.id, from: n.from, conv: n.conv };
  return null;
}
export function registry(): RegistryEntry[] {
  const out: RegistryEntry[] = [];
  for (const a of Object.values(MEDIA)) {
    const at = mediaNode(a.id)!; const w = where(at.scene);
    out.push({ id: a.id, type: a.type === 'audio' ? 'voice-note' : 'image', character: a.sender, ...w, path: assetPath(a),
      trigger: `message in "${at.conv}" (${at.scene})${CONDITIONAL[a.id] ? ' — ' + CONDITIONAL[a.id] : ''}`,
      need: needOf(a.id), status: a.status,
      transcript: a.transcript ? 'manifest transcript' : 'caption + description',
      fallback: a.type === 'audio' ? 'voice card + transcript; "audio unavailable" + retry if the file fails' : 'description card; "image unavailable" + retry if the file fails',
      gallery: true, replay: 'any time after delivery (chat or Gallery)',
      spoiler: 'never shown before its message is delivered; placeholders show only the caption/description the player has already received' });
  }
  for (const c of Object.values(CALLS)) {
    const w = where(c.scene);
    out.push({ id: c.callId, type: c.video ? 'video-call' : 'call', character: c.from, ...w,
      path: c.video ? `${callVideoPath(c.callId, 1)} … + ${callLinePath(c.callId, 1)} …` : `${callLinePath(c.callId, 1)} …`,
      trigger: `incoming call (${c.scene})${CONDITIONAL[c.callId] ? ' — ' + CONDITIONAL[c.callId] : ''}`,
      need: needOf(c.callId), status: CALL_MEDIA[c.callId].status,
      transcript: 'call lines (shown as subtitles; voicemail transcript if not answered)',
      fallback: c.video ? 'voice + poster, else avatar + text subtitles' : 'text subtitles on the call screen',
      gallery: false, replay: 'Phone → Recents after the call (answered or voicemail)',
      spoiler: 'only playable once the call has happened; voicemail never includes player lines' });
  }
  for (const e of Object.values(AVATARS)) if (e) out.push({ id: `avatar_${e.id}`, type: 'avatar', character: e.id, path: e.path,
    trigger: 'wherever the character appears (lists, headers, contacts, calls, recents)', need: 'recommended', status: e.status,
    transcript: '—', fallback: 'initial on the character colour; "?" while unknown', gallery: false, replay: '—',
    spoiler: `hidden until the character is known${e.object ? '; object image, never a face' : ''}${e.then ? `; "then" appearance only after ${e.then.revealedBy}` : ''}` });
  for (const [id, g] of Object.entries(GROUP_ICONS)) out.push({ id: `group_${id}`, type: 'group-icon', character: id, path: g.path,
    trigger: 'group chat rows and header', need: 'optional', status: g.status, transcript: '—', fallback: '◎', gallery: false, replay: '—', spoiler: 'objects only, no faces' });
  for (const [id, x] of Object.entries(SFX)) out.push({ id: `sfx_${id}`, type: 'sfx', character: '—', path: x.path,
    trigger: id === 'ring' ? 'incoming call' : id === 'end' ? 'call ends' : 'message in another chat', need: 'optional', status: x.status,
    transcript: '—', fallback: 'synthesised tone (respects Notification sounds)', gallery: false, replay: '—', spoiler: '—' });
  return out;
}
