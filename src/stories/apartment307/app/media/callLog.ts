/**
 * Call history (Phone → Recents) and in-progress call state.
 * The history is derived from what the engine already writes into the chats (the `<node>#h` system line and the call's
 * lines), so it works for every existing save — including saves made before V3 — without a save-format change.
 */
import { currentStorage } from '../platform';
const safeStorage = (): Storage | undefined => { try { return currentStorage(); } catch { return undefined; } };
import type { GameState } from '../engine/runtime';
import type { CharacterId } from '../engine/types';
import { CALL_BY_NODE } from './registry';

export type CallResult = 'answered' | 'declined' | 'missed';
export interface CallLogEntry {
  nodeId: string; callId: string; conv: string; from: CharacterId; video: boolean; result: CallResult;
  /** The engine's own system line, e.g. "Voice call · 2 min" or "Missed voice call · voicemail". */
  label: string; clock?: string; ts: number;
  /** The chat messages that make up the call (transcript / voicemail), in order. */
  messageIds: string[];
}

export function callLog(s: GameState): CallLogEntry[] {
  const out: CallLogEntry[] = [];
  for (const [convId, c] of Object.entries(s.convs)) {
    c.messages.forEach((m, idx) => {
      if (!m.system || !m.id.endsWith('#h')) return;
      const nodeId = m.id.slice(0, -2);
      const info = CALL_BY_NODE[nodeId];
      if (!info) return;
      const result: CallResult = m.text.startsWith('Declined') || s.flags.includes(`declined_${info.callId}`) ? 'declined'
        : m.text.startsWith('Missed') || s.flags.includes(`unanswered_${info.callId}`) ? 'missed' : 'answered';
      const parts = c.messages.slice(idx + 1).filter((x) => x.id.startsWith(`${nodeId}#`) && !x.id.endsWith('#h'));
      out.push({ nodeId, callId: info.callId, conv: convId, from: info.from, video: info.video, result, label: m.text,
        clock: parts[0]?.clock, ts: m.ts, messageIds: parts.map((x) => x.id) });
    });
  }
  return out.sort((a, b) => b.ts - a.ts);
}

// ---------------------------------------------------------------- an answered call in progress (survives reload)
const KEY = 'apt307.call';
export interface CallProgress { node: string; pos: number; picks: Record<number, string>; elapsed: number }
/** Kept apart from the save: a broken or stale entry can never damage the saved game. */
export function loadCallProgress(node: string, storage: Storage | undefined = safeStorage()): CallProgress | null {
  try {
    const p = JSON.parse(storage?.getItem(KEY) ?? 'null') as CallProgress | null;
    return p && p.node === node && Number.isInteger(p.pos) && p.pos >= 0 ? { ...p, picks: p.picks ?? {}, elapsed: p.elapsed ?? 0 } : null;
  } catch { return null; }
}
export function saveCallProgress(p: CallProgress, storage: Storage | undefined = safeStorage()) { try { storage?.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export function clearCallProgress(storage: Storage | undefined = safeStorage()) { try { storage?.removeItem(KEY); } catch { /* ignore */ } }
