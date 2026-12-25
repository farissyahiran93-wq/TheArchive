/**
 * Turns a scripted call into the steps the call screen plays: the caller's lines (each with its own audio file and video
 * segment) and the player's decision points, where the game waits for the player to pick a reply and press Send.
 * Pure functions: no React, no DOM — unit-tested in tests/media.test.ts.
 */
import type { CallLine, CharacterId } from '../engine/types';
import { callLinePath, callReplyPath } from './registry';

export type CallStep =
  | { k: 'npc'; key: string; from: CharacterId; text: string; audio: string; seg: number; segOpt?: string }
  | { k: 'reply'; key: string; i: number; options: { id: string; text: string }[] };

/** The caller's line index → 1-based recording number (only the caller's main-path lines are numbered). */
export function lineNumber(lines: CallLine[], i: number): number {
  let n = 0;
  for (let k = 0; k <= i && k < lines.length; k++) if (lines[k].from !== 'me') n++;
  return n;
}

/**
 * Steps for a call given the replies chosen so far (`picks`: player-line index → option id). A reply that hasn't been
 * chosen yet stops nothing here — the screen simply waits at that step — but its option's follow-up lines only appear
 * once it is chosen, so NPC responses always follow the player's choice.
 */
export function callSteps(callId: string, lines: CallLine[], picks: Record<number, string> = {}): CallStep[] {
  const out: CallStep[] = [];
  let seg = 1; let segOpt: string | undefined;
  lines.forEach((l, i) => {
    if (l.from !== 'me') {
      out.push({ k: 'npc', key: `${i}`, from: l.from, text: l.text, audio: callLinePath(callId, lineNumber(lines, i)), seg, segOpt });
      return;
    }
    const options = l.options?.length ? l.options.map((o) => ({ id: o.id, text: o.text })) : [{ id: 'send', text: l.text }];
    out.push({ k: 'reply', key: `${i}`, i, options });
    seg++; segOpt = undefined;
    const picked = l.options?.find((o) => o.id === picks[i]);
    if (picked?.reply?.length) {
      segOpt = picked.id;
      picked.reply.forEach((r, j) => out.push({ k: 'npc', key: `${i}r${j}`, from: r.from, text: r.text, audio: callReplyPath(callId, i, picked.id, j), seg, segOpt }));
    }
  });
  return out;
}

/** How long a caller line stays on screen when there is no audio (same pacing the text-only calls always used). */
export const textMs = (text: string, speed: number, first = false) => (first ? 600 : 900 + text.length * 35) / Math.max(0.1, speed);

/** Audio file for a recorded line, from a chat message id `<node>#<i>` or `<node>#<i>r<j>` (call replay). */
export function audioForMessage(callId: string, lines: CallLine[], suffix: string, picks: Record<number, string> = {}): string | null {
  const m = suffix.match(/^(\d+)(?:r(\d+))?$/);
  if (!m) return null;
  const i = Number(m[1]);
  if (!lines[i]) return null;
  if (m[2] !== undefined) { const opt = picks[i]; return opt ? callReplyPath(callId, i, opt, Number(m[2])) : null; }
  return lines[i].from === 'me' ? null : callLinePath(callId, lineNumber(lines, i));
}
