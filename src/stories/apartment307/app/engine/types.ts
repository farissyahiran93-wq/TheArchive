// Authoring format (what writers use) and compiled format (what the runtime executes).

export type CharacterId =
  | 'me' | 'mia' | 'olivia' | 'ethan' | 'chloe' | 'ryan' | 'isabel' | 'nathan' | 'shaw' | 'emily'
  | 'margaret' | 'richard' | 'system';

export type Tone = 'supportive' | 'direct' | 'skeptical' | 'humorous' | 'reserved' | 'investigative' | 'flirty';

/** Hidden relationship dimensions. Never shown to the player as numbers. */
export type Dim = 'trust' | 'friendship' | 'chemistry' | 'attraction' | 'intimacy' | 'tension';
export const DIMS: Dim[] = ['trust', 'friendship', 'chemistry', 'attraction', 'intimacy', 'tension'];
export type BondDelta = Partial<Record<CharacterId, Partial<Record<Dim, number>>>>;
/** Shorthand: +n friendship and +n trust. */
export type RelDelta = Partial<Record<CharacterId, number>>;

/**
 * Condition expression, evaluated against the game state:
 *  "flag" | "!flag" | "male" | "female" | "eligible:ryan" | "ryan.chemistry>=3" | "ryan.tension<2"
 *  Combine with " & " (all must hold).
 */
export type Cond = string;

export interface ChoiceOption {
  id: string;            // unique within the choice
  tone: Tone;
  text: string;          // what the player sends (supports {NAME} etc.)
  rel?: RelDelta;
  bond?: BondDelta;
  flags?: string[];      // flags set when chosen
  requires?: Cond;       // option only offered when true (e.g. flirting needs romance eligibility)
  then: Step[];          // localized branch; reconnects after the choice
}

/**
 * One line of a scripted call. A line `from: 'me'` is a decision point: the player sends it (and, if `options` are given,
 * first picks one; the chosen option's `reply` lines follow before the call continues). Every existing call uses a single
 * canonical reply; `options` exist so future interactive calls need no engine change.
 */
export interface CallLine { from: CharacterId; text: string; options?: CallReplyOption[] }
export interface CallReplyOption { id: string; text: string; reply?: CallLine[]; flags?: string[] }

export type Step =
  | { k: 'msg'; from: CharacterId; text: string; media?: string; delay?: number }
  | { k: 'sys'; text: string }
  | { k: 'conv'; conv: string }                 // subsequent steps happen in this conversation
  | { k: 'add'; conv: string }                  // unlock a conversation silently
  | { k: 'open'; conv: string; note?: string }  // unlock and wait until the player opens it
  | { k: 'flag'; set: string }
  | { k: 'if'; cond: Cond; then: Step[]; else?: Step[] }
  | { k: 'choice'; id: string; options: ChoiceOption[] }
  | { k: 'contact'; id: CharacterId }
  | { k: 'input'; field: 'name'; prompt: string }
  | { k: 'time'; day: string; at: string }
  | { k: 'call'; id: string; from: CharacterId; video?: boolean; lines: CallLine[] };

export interface ThreadDef { id: string; conv: string; steps: Step[] }

export interface SceneDef {
  id: string;        // e.g. ch01_s01
  chapter: number;
  index: number;     // 1..10 within chapter
  title: string;
  startConv: string;
  steps: Step[];
  /** Private conversations that run at the same time after `steps`; the player may finish them in any order. */
  threads?: ThreadDef[];
}

export interface ChapterDef {
  number: number;
  title: string;
  objective: string;
  scenes: SceneDef[];
  /**
   * Phrases that must not appear in this chapter (premature-revelation guard).
   * `{ re, from }` forbids a phrase only in scenes whose index is below `from` (a reveal that lands mid-chapter).
   */
  forbidden?: (RegExp | { re: RegExp; from: number })[];
}

// ---------- compiled ----------
export interface CompiledOption { id: string; tone: Tone; text: string; rel?: RelDelta; bond?: BondDelta; flags?: string[]; requires?: Cond; to: number }
export type Node =
  | { id: string; k: 'msg'; conv: string; from: CharacterId; text: string; media?: string; delay?: number }
  | { id: string; k: 'sys'; conv: string; text: string }
  | { id: string; k: 'add'; conv: string }
  | { id: string; k: 'open'; conv: string; note?: string }
  | { id: string; k: 'flag'; conv: string; set: string }
  | { id: string; k: 'cond'; conv: string; cond: Cond; elseTo: number }
  | { id: string; k: 'jump'; conv: string; to: number }
  | { id: string; k: 'contact'; conv: string; who: CharacterId }
  | { id: string; k: 'input'; conv: string; field: 'name'; prompt: string }
  | { id: string; k: 'time'; conv: string; day: string; at: string }
  | { id: string; k: 'call'; conv: string; callId: string; from: CharacterId; video?: boolean; lines: CallLine[] }
  | { id: string; k: 'choice'; conv: string; choiceId: string; options: CompiledOption[] }
  | { id: string; k: 'end'; conv: string };

export interface CompiledScene { def: SceneDef; nodes: Node[]; threads: Node[][] }
