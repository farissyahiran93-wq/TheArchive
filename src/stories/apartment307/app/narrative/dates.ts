import type { GameState } from '../engine/runtime';
/** Story dates derive from the stored new-game date so the timeline is always consistent. */
export const emilyYear = (startISO: string) => new Date(startISO).getFullYear() - 7;

/** Replaces {EMILY_YEAR}, {NAME}, {FORMAL} ("Ms. Sam"), {they}/{them}/{their} (player pronouns). */
export function fillTokens(text: string, s: Pick<GameState, 'startDate' | 'identity'>): string {
  const name = s.identity.name || 'there';
  const g = s.identity.gender;
  const formal = s.identity.title === 'mr' ? `Mr. ${name}` : s.identity.title === 'ms' ? `Ms. ${name}` : name;
  return text
    .replace(/\{EMILY_YEAR\}/g, String(emilyYear(s.startDate)))
    .replace(/\{NAME\}/g, name).replace(/\{FORMAL\}/g, formal)
    .replace(/\{they\}/g, g === 'male' ? 'he' : g === 'female' ? 'she' : 'they')
    .replace(/\{them\}/g, g === 'male' ? 'him' : g === 'female' ? 'her' : 'them')
    .replace(/\{their\}/g, g === 'male' ? 'his' : g === 'female' ? 'her' : 'their');
}
