import { type GameState, SAVE_VERSION, newGame } from '../engine/runtime';
import { currentStorage } from '../platform';

const KEY = 'apt307.save';
const SETTINGS_KEY = 'apt307.settings';

type Migration = (s: any) => any;
/** migrations[n] upgrades a save from version n to n+1. */
export const migrations: Record<number, Migration> = {
  // v1 (prototype): numeric `rel`, `playerName` → v2: hidden bonds, identity, thread counters
  1: (s) => {
    const bonds: any = {};
    for (const [k, v] of Object.entries(s.rel ?? {})) bonds[k] = { trust: v, friendship: v, chemistry: 0, attraction: 0, intimacy: 0, tension: 0 };
    const flags: string[] = s.flags ?? [];
    const gender = flags.includes('title_mr') ? 'male' : flags.includes('title_ms') ? 'female' : null;
    const { rel: _r, playerName, ...rest } = s;
    return { ...rest, version: 2, tpc: [], bonds,
      identity: { name: playerName ?? '', title: gender === 'male' ? 'mr' : gender === 'female' ? 'ms' : null, gender, pronouns: gender === 'male' ? 'he/him' : gender === 'female' ? 'she/her' : null } };
  },
};

export function migrate(raw: any): GameState {
  let s = raw;
  while (s && typeof s.version === 'number' && s.version < SAVE_VERSION) {
    const fn = migrations[s.version];
    if (!fn) throw new Error(`No migration from save v${s.version}`);
    s = fn(s);
  }
  return s as GameState;
}

export function loadGame(storage: Storage = currentStorage()): GameState | null {
  try { const raw = storage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : null; } catch { return null; }
}
export function saveGame(s: GameState, storage: Storage = currentStorage()) { storage.setItem(KEY, JSON.stringify(s)); }
export function resetGame(storage: Storage = currentStorage()): GameState { const s = newGame(); saveGame(s, storage); return s; }

/** `sound`: notification, ringtone and call sounds. `voices`: recorded character voices in calls (subtitles always show). */
export interface Settings { speed: number; reducedMotion: boolean; sound: boolean; voices: boolean; textSize: 'small' | 'medium' | 'large' }
export const DEFAULT_SETTINGS: Settings = { speed: 1, reducedMotion: false, sound: true, voices: true, textSize: 'medium' };
export function loadSettings(): Settings {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(currentStorage().getItem(SETTINGS_KEY) ?? '{}') }; } catch { return DEFAULT_SETTINGS; }
}
export function saveSettings(s: Settings) { currentStorage().setItem(SETTINGS_KEY, JSON.stringify(s)); }
