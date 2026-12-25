import { DIMS, type BondDelta, type CharacterId, type CompiledScene, type Cond, type Dim, type Node } from './types';

export const SAVE_VERSION = 2;

export interface ChatMessage { id: string; from: CharacterId; text: string; media?: string; ts: number; system?: boolean; clock?: string; call?: 'answered' | 'voicemail' }
export interface ConvState { unlocked: boolean; opened: boolean; messages: ChatMessage[]; unread: number }
export type Gender = 'male' | 'female';
export interface Identity { name: string; title: 'mr' | 'ms' | null; gender: Gender | null; pronouns: 'he/him' | 'she/her' | null }

/** Who can be romanced, decided by the fictional player's Mr./Ms. choice. */
export const ROMANCE: Record<Gender, CharacterId[]> = {
  male: ['mia', 'chloe', 'isabel'],
  female: ['ryan', 'ethan', 'nathan'],
};

export interface GameState {
  version: number;
  startDate: string;
  sceneIdx: number;
  pc: number;
  /** Per-thread program counters for the current scene's concurrent conversations. */
  tpc: number[];
  /** Story clock of each concurrent thread ([day, minutes]); keeps a thread's timestamps in its own timeline. Optional: older saves lack it. */
  tclock?: ([string, number] | null)[];
  convs: Record<string, ConvState>;
  bonds: Partial<Record<CharacterId, Record<Dim, number>>>;
  flags: string[];
  choices: Record<string, string>;
  contacts: CharacterId[];
  media: string[];
  completedChapters: number[];
  ack: number;
  finished: boolean;
  identity: Identity;
  day: string;
  minutes: number;
}

export function newGame(now = new Date()): GameState {
  return {
    version: SAVE_VERSION, startDate: now.toISOString(), sceneIdx: 0, pc: 0, tpc: [], convs: {}, bonds: {}, flags: [],
    choices: {}, contacts: [], media: [], completedChapters: [], ack: 0, finished: false,
    identity: { name: '', title: null, gender: null, pronouns: null }, day: 'Monday', minutes: 9 * 60,
  };
}

/** Where the runtime is currently executing: -1 = the scene's main list, n = concurrent thread n. */
export type Loc = number;
type N<K extends Node['k']> = Extract<Node, { k: K }>;
export type Wait =
  | { type: 'msg'; loc: Loc; node: N<'msg'>; delay: number }
  | { type: 'choice'; loc: Loc; node: N<'choice'>; options: N<'choice'>['options'] }
  | { type: 'input'; loc: Loc; node: N<'input'> }
  | { type: 'call'; loc: Loc; node: N<'call'> }
  | { type: 'open'; conv: string }
  | { type: 'away'; conv: string }
  | { type: 'chapterEnd'; chapter: number }
  /** Live play only (see AdvanceOptions.gapReleased): the scene has ended and the phone stays quiet for a moment. */
  | { type: 'gap'; scene: number }
  | { type: 'done' };

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Is (day, min) after the current clock? Concurrent threads span at most a few days, so 1–3 days ahead counts as later. */
function isLater(curDay: string, curMin: number, day: string, min: number): boolean {
  const a = WEEK.indexOf(curDay), b = WEEK.indexOf(day);
  if (a < 0 || b < 0) return true;
  const ahead = (b - a + 7) % 7;
  return ahead === 0 ? min >= curMin : ahead <= 3;
}

/**
 * Copy of the state for the next immutable update. Message objects are never mutated after they are created, so they
 * are shared rather than deep-copied; every container that the runtime mutates is copied. (A full structuredClone of a
 * late-game save — thousands of messages — on every delivered message was the main cost on slow phones and in tests.)
 */
export function cloneState(input: GameState): GameState {
  const convs: Record<string, ConvState> = {};
  for (const [k, c] of Object.entries(input.convs)) convs[k] = { ...c, messages: c.messages.slice() };
  const bonds: GameState['bonds'] = {};
  for (const [k, b] of Object.entries(input.bonds)) bonds[k as CharacterId] = { ...b! };
  return {
    ...input, convs, bonds, tpc: input.tpc.slice(), tclock: input.tclock?.map((t) => (t ? [t[0], t[1]] : null)),
    flags: input.flags.slice(), choices: { ...input.choices }, contacts: input.contacts.slice(), media: input.media.slice(),
    completedChapters: input.completedChapters.slice(), identity: { ...input.identity },
  };
}

const conv = (s: GameState, id: string): ConvState => (s.convs[id] ??= { unlocked: false, opened: false, messages: [], unread: 0 });
/** Typing time for a message without its own `delay` (ms at Normal speed): a short line about 1 s, longer lines up to 4 s. */
export const defaultDelay = (text: string) => Math.min(4000, 1000 + text.length * 40);

// ---------- relationships & conditions ----------
export function bond(s: GameState, who: CharacterId): Record<Dim, number> {
  return (s.bonds[who] ??= Object.fromEntries(DIMS.map((d) => [d, 0])) as Record<Dim, number>);
}
/**
 * The romance partner the player has committed to, if any: a first-kiss milestone in Chapter 4 (`<who>_together`) that
 * hasn't since been turned into another ending, a "together" ending in Chapter 5, or Nathan's route kept open after S37.
 */
export function committedTo(s: GameState): CharacterId | null {
  if (!s.identity.gender) return null;
  const has = (f: string) => s.flags.includes(f);
  for (const o of ROMANCE[s.identity.gender]) {
    const ended = s.flags.some((f) => f.startsWith(`end_${o}_`) && f !== `end_${o}_together`);
    if (has(`end_${o}_together`) || (has(`${o}_together`) && !ended)) return o;
    if (o === 'nathan' && has('stay_nathan') && !has('nathan_ended') && !ended) return o;
  }
  return null;
}

/** Romance is offered only for the player's Mr./Ms. choice, and never with someone else once the player is committed. */
export const eligible = (s: GameState, who: CharacterId) => {
  if (!s.identity.gender || !ROMANCE[s.identity.gender].includes(who)) return false;
  const c = committedTo(s);
  return c === null || c === who;
};

function applyBond(s: GameState, delta: BondDelta) {
  for (const [who, dims] of Object.entries(delta) as [CharacterId, Partial<Record<Dim, number>>][]) {
    const b = bond(s, who);
    for (const [d, v] of Object.entries(dims) as [Dim, number][]) {
      // romance dimensions only accrue where romance is possible; otherwise warmth becomes friendship
      if ((d === 'attraction' || d === 'chemistry') && !eligible(s, who)) b.friendship += v > 0 ? Math.ceil(v / 2) : 0;
      else b[d] += v;
    }
  }
}

export function evalCond(s: GameState, expr: Cond): boolean {
  return expr.split('&').map((x) => x.trim()).every((c) => {
    if (c.startsWith('!')) return !evalCond(s, c.slice(1));
    if (c === 'male' || c === 'female') return s.identity.gender === c;
    if (c.startsWith('eligible:')) return eligible(s, c.slice(9) as CharacterId);
    // "ryan.chemistry>=3", or compared with another bond: "mia.chemistry>=chloe.chemistry"
    const m = c.match(/^(\w+)\.(\w+)\s*(>=|<=|>|<|==)\s*(-?\d+|\w+\.\w+)$/);
    if (m) {
      const rhs = m[4].match(/^(\w+)\.(\w+)$/);
      const v = bond(s, m[1] as CharacterId)[m[2] as Dim] ?? 0;
      const n = rhs ? bond(s, rhs[1] as CharacterId)[rhs[2] as Dim] ?? 0 : Number(m[4]);
      return m[3] === '>=' ? v >= n : m[3] === '<=' ? v <= n : m[3] === '>' ? v > n : m[3] === '<' ? v < n : v === n;
    }
    return s.flags.includes(c);
  });
}

function syncIdentity(s: GameState) {
  if (s.flags.includes('title_mr')) s.identity = { ...s.identity, title: 'mr', gender: 'male', pronouns: 'he/him' };
  if (s.flags.includes('title_ms')) s.identity = { ...s.identity, title: 'ms', gender: 'female', pronouns: 'she/her' };
}

// ---------- clock ----------
export function parseClock(t: string): number {
  const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = Number(m[1]) % 12; if (m[3].toUpperCase() === 'PM') h += 12;
  return h * 60 + Number(m[2]);
}
export function formatClock(min: number): string {
  const h = Math.floor(min / 60), mm = String(min % 60).padStart(2, '0');
  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
}

// ---------- execution ----------
const listOf = (scene: CompiledScene, loc: Loc) => (loc < 0 ? scene.nodes : scene.threads[loc]);
const getPc = (s: GameState, loc: Loc) => (loc < 0 ? s.pc : s.tpc[loc] ?? 0);
const setPc = (s: GameState, loc: Loc, v: number) => { if (loc < 0) s.pc = v; else s.tpc[loc] = v; };

/** Runs instant nodes in one list; returns the wait it stops on, or 'end'. */
function runList(s: GameState, scene: CompiledScene, loc: Loc, openConv: string | null): Wait | 'end' {
  const nodes = listOf(scene, loc);
  for (let guard = 0; guard < 5000; guard++) {
    const pc = getPc(s, loc);
    const node = nodes[pc];
    switch (node.k) {
      case 'msg': {
        const c = conv(s, node.conv); c.unlocked = true;
        if (openConv !== node.conv && c.unread > 0) return { type: 'away', conv: node.conv };
        return { type: 'msg', loc, node, delay: node.delay ?? defaultDelay(node.text) };
      }
      case 'choice': {
        conv(s, node.conv).unlocked = true;
        return { type: 'choice', loc, node, options: node.options.filter((o) => !o.requires || evalCond(s, o.requires)) };
      }
      case 'input': conv(s, node.conv).unlocked = true; return { type: 'input', loc, node };
      case 'call': return { type: 'call', loc, node };
      case 'time': {
        const t = parseClock(node.at);
        // The phone's status-bar clock follows the story forwards only: a concurrent thread that is set earlier than
        // the clock (because the player answered a later chat first) keeps its own time but doesn't wind the phone back.
        if (loc < 0 || isLater(s.day, s.minutes, node.day, t)) { s.day = node.day; s.minutes = t; }
        if (loc >= 0) (s.tclock ??= [])[loc] = [node.day, t];
        const c = conv(s, node.conv); c.unlocked = true;
        c.messages.push({ id: node.id, from: 'system', text: `${node.day} · ${node.at}`, ts: Date.now(), system: true });
        setPc(s, loc, pc + 1); break;
      }
      case 'sys': {
        const c = conv(s, node.conv); c.unlocked = true;
        c.messages.push({ id: node.id, from: 'system', text: node.text, ts: Date.now(), system: true });
        setPc(s, loc, pc + 1); break;
      }
      case 'add': conv(s, node.conv).unlocked = true; setPc(s, loc, pc + 1); break;
      case 'open': {
        const c = conv(s, node.conv); c.unlocked = true;
        if (node.note && !c.messages.some((x) => x.id === node.id)) c.messages.push({ id: node.id, from: 'system', text: node.note, ts: Date.now(), system: true });
        if (openConv === node.conv) { c.opened = true; setPc(s, loc, pc + 1); break; }
        // Badge the conversation so the player can see where the story continues — also when it was opened in an
        // earlier scene (Ch2 S18 found this: the wait was invisible in the Messages list). Idempotent across reloads.
        c.unread = Math.max(c.unread, 1);
        return { type: 'open', conv: node.conv };
      }
      case 'flag': if (!s.flags.includes(node.set)) s.flags.push(node.set); syncIdentity(s); setPc(s, loc, pc + 1); break;
      case 'contact': if (!s.contacts.includes(node.who)) s.contacts.push(node.who); setPc(s, loc, pc + 1); break;
      case 'cond': setPc(s, loc, evalCond(s, node.cond) ? pc + 1 : node.elseTo); break;
      case 'jump': setPc(s, loc, node.to); break;
      case 'end': return 'end';
    }
  }
  throw new Error('Narrative engine loop guard tripped');
}

const threadConv = (scene: CompiledScene, s: GameState, i: number) => scene.threads[i][getPc(s, i)]?.conv;

export interface AdvanceOptions {
  /**
   * Pause between scenes. When set, a scene whose index is greater than this value stops at its end with a `gap` wait
   * instead of running straight into the next scene; the UI waits a few seconds, then passes that scene's index here.
   * Left unset (tests, tools), scenes follow each other immediately, exactly as before.
   */
  gapReleased?: number;
}

/** Runs all instant nodes and returns what the game is waiting on. Returns a new state. */
export function advance(input: GameState, scenes: CompiledScene[], openConv: string | null, opts: AdvanceOptions = {}): { state: GameState; wait: Wait } {
  const s: GameState = cloneState(input);
  for (let guard = 0; guard < 200; guard++) {
    if (s.sceneIdx >= scenes.length) { s.finished = true; return { state: s, wait: { type: 'done' } }; }
    const scene = scenes[s.sceneIdx];
    const main = runList(s, scene, -1, openConv);
    if (main !== 'end') return { state: s, wait: main };

    // concurrent private conversations: the one being viewed wins; otherwise deliver whatever can arrive
    if (scene.threads.length) {
      while (s.tpc.length < scene.threads.length) s.tpc.push(0);
      const results = scene.threads.map((_, i) => runList(s, scene, i, openConv));
      const live = results.map((r, i) => ({ r, i })).filter((x) => x.r !== 'end') as { r: Wait; i: number }[];
      if (live.length) {
        const viewing = live.find((x) => threadConv(scene, s, x.i) === openConv && x.r.type !== 'away');
        const call = live.find((x) => x.r.type === 'call');
        const arriving = live.find((x) => x.r.type === 'msg');
        return { state: s, wait: (call ?? viewing ?? arriving ?? live[0]).r };
      }
    }

    if (opts.gapReleased !== undefined && opts.gapReleased < s.sceneIdx) return { state: s, wait: { type: 'gap', scene: s.sceneIdx } };
    const ch = scene.def.chapter;
    const next = scenes[s.sceneIdx + 1];
    if (!next || next.def.chapter !== ch) {
      if (!s.completedChapters.includes(ch)) s.completedChapters.push(ch);
      if (s.ack < ch) return { state: s, wait: { type: 'chapterEnd', chapter: ch } };
    }
    s.sceneIdx++; s.pc = 0; s.tpc = []; s.tclock = [];
  }
  throw new Error('advance guard tripped');
}

function at(s: GameState, scenes: CompiledScene[], loc: Loc) {
  return listOf(scenes[s.sceneIdx], loc)[getPc(s, loc)];
}
function stamp(s: GameState, c: ConvState, loc: Loc = -1) {
  // A concurrent thread continues from its own clock, so replying in one chat never takes another chat's time.
  const own = loc >= 0 ? s.tclock?.[loc] : null;
  const step = c.messages.length % 3 === 0 ? 1 : 0;
  if (own) {
    const t: [string, number] = [own[0], (own[1] + step) % 1440];
    s.tclock![loc] = t;
    if (isLater(s.day, s.minutes, t[0], t[1])) { s.day = t[0]; s.minutes = t[1]; }
    return formatClock(t[1]);
  }
  s.minutes = (s.minutes + step) % 1440;
  return formatClock(s.minutes);
}

export function deliver(input: GameState, scenes: CompiledScene[], loc: Loc, openConv: string | null, text: (t: string) => string = (t) => t): GameState {
  const s: GameState = cloneState(input);
  const node = at(s, scenes, loc);
  if (node.k !== 'msg') return s;
  const c = conv(s, node.conv); c.unlocked = true;
  c.messages.push({ id: node.id, from: node.from, text: text(node.text), media: node.media, ts: Date.now(), clock: stamp(s, c, loc) });
  if (openConv !== node.conv) c.unread++;
  if (node.media && !s.media.includes(node.media)) s.media.push(node.media);
  setPc(s, loc, getPc(s, loc) + 1);
  return s;
}

export function submitInput(input: GameState, scenes: CompiledScene[], loc: Loc, value: string): GameState {
  const s: GameState = cloneState(input);
  const node = at(s, scenes, loc);
  if (node.k !== 'input') return s;
  const clean = value.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 20) || 'Alex';
  s.identity.name = clean;
  const c = conv(s, node.conv);
  c.messages.push({ id: `${node.id}#me`, from: 'me', text: clean, ts: Date.now(), clock: stamp(s, c, loc) });
  setPc(s, loc, getPc(s, loc) + 1);
  return s;
}

export function choose(input: GameState, scenes: CompiledScene[], loc: Loc, optionId: string, text: (t: string, s: GameState) => string = (t) => t): GameState {
  const s: GameState = cloneState(input);
  const node = at(s, scenes, loc);
  if (node.k !== 'choice') return s;
  const o = node.options.find((x) => x.id === optionId);
  if (!o || (o.requires && !evalCond(s, o.requires))) return s;
  for (const f of o.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
  syncIdentity(s);
  for (const [k, v] of Object.entries(o.rel ?? {})) applyBond(s, { [k]: { friendship: v, trust: v } });
  if (o.bond) applyBond(s, o.bond);
  const c = conv(s, node.conv);
  if (!o.text.startsWith('[')) c.messages.push({ id: `${node.id}#me`, from: 'me', text: text(o.text, s), ts: Date.now(), clock: stamp(s, c, loc) });
  s.choices[node.id] = o.id;
  setPc(s, loc, o.to);
  return s;
}

/** Ends an incoming call. Declining never loses story: the content arrives as a voicemail transcript. */
/** How an incoming call ended: picked up, rejected with the red button, or left ringing until it stopped. */
export type CallOutcome = 'answered' | 'declined' | 'missed';

/**
 * `picks` (answered calls only) maps the index of a player line to the option the player sent there. Lines without
 * options need no pick; a line with options defaults to its first option. Choices are stored as `choices['<node>#<i>']`.
 */
export function finishCall(input: GameState, scenes: CompiledScene[], loc: Loc, outcome: boolean | CallOutcome, text: (t: string) => string = (t) => t, picks: Record<number, string> = {}): GameState {
  const result: CallOutcome = outcome === true ? 'answered' : outcome === false ? 'declined' : outcome;
  const answered = result === 'answered';
  const s: GameState = cloneState(input);
  const node = at(s, scenes, loc);
  if (node.k !== 'call') return s;
  const c = conv(s, node.conv); c.unlocked = true;
  const kind = node.video ? 'Video call' : 'Voice call';
  c.messages.push({ id: `${node.id}#h`, from: 'system', system: true, ts: Date.now(), text: answered ? `${kind} · ${Math.max(1, Math.round(node.lines.length / 4))} min` : `${result === 'declined' ? 'Declined' : 'Missed'} ${kind.toLowerCase()} · voicemail` });
  const tag = answered ? 'answered' as const : 'voicemail' as const;
  node.lines.forEach((l, i) => {
    if (l.from !== 'me') { c.messages.push({ id: `${node.id}#${i}`, from: l.from, text: text(l.text), ts: Date.now(), clock: stamp(s, c, loc), call: tag }); return; }
    if (!answered) return; // a voicemail has no player side
    const opt = l.options?.length ? (l.options.find((o) => o.id === picks[i]) ?? l.options[0]) : null;
    c.messages.push({ id: `${node.id}#${i}`, from: 'me', text: text(opt ? opt.text : l.text), ts: Date.now(), clock: stamp(s, c, loc), call: tag });
    if (!opt) return;
    s.choices[`${node.id}#${i}`] = opt.id;
    for (const f of opt.flags ?? []) if (!s.flags.includes(f)) s.flags.push(f);
    (opt.reply ?? []).forEach((r, j) => c.messages.push({ id: `${node.id}#${i}r${j}`, from: r.from, text: text(r.text), ts: Date.now(), clock: stamp(s, c, loc), call: tag }));
  });
  // `missed_<id>` means "not answered" (the story's voicemail fallbacks read it); `declined_` / `unanswered_` say how.
  const fs = answered ? [`answered_${node.callId}`] : [`missed_${node.callId}`, `${result === 'declined' ? 'declined' : 'unanswered'}_${node.callId}`];
  for (const f of fs) if (!s.flags.includes(f)) s.flags.push(f);
  setPc(s, loc, getPc(s, loc) + 1);
  return s;
}

export function markRead(input: GameState, convId: string): GameState {
  const c = input.convs[convId];
  if (!c || (c.unread === 0 && c.opened)) return input;
  const s = cloneState(input);
  s.convs[convId].unread = 0; s.convs[convId].opened = true;
  return s;
}

export const ackChapter = (input: GameState, chapter: number): GameState => ({ ...input, ack: Math.max(input.ack, chapter) });

/** Developer helper: jump to the start of a scene (history and flags are not reconstructed). */
export function jumpToScene(input: GameState, sceneIdx: number, scenes: CompiledScene[]): GameState {
  const s = cloneState(input);
  s.sceneIdx = sceneIdx; s.pc = 0; s.tpc = []; s.tclock = []; s.ack = scenes[sceneIdx].def.chapter - 1;
  if (!s.identity.name) s.identity.name = 'Dev';
  return s;
}
