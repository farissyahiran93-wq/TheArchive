import type { GameState } from '../engine/runtime';



export interface EndingSummary { title: string; lines: string[] }
export interface EndingText {
  title: string; verdict: string; routes: [flag: string, line: string][]; moments: [flag: string, line: string][];
  leaves: string; undecided: string; stayed: string; last: string;
}

/** Every line of the final screen, as data (a host can ship it with the last chapter instead of with the app). */
// Filled from the last chapter's package (see ../../chapters.ts).
export const ENDING_TEXT: EndingText = { title: 'Apartment 307', verdict: '', routes: [], moments: [], leaves: '', undecided: '', stayed: '', last: '' };


/** The personalised final screen, built only from flags the player actually set. */
export function endingSummary(s: Pick<GameState, 'flags'>, text: EndingText = ENDING_TEXT): EndingSummary {
  const has = (f: string) => s.flags.includes(f);
  const lines: string[] = [text.verdict];
  const route = text.routes.find(([f]) => has(f));
  if (route) lines.push(route[1]);
  lines.push(has('leaves_ashbourne') ? text.leaves : has('undecided_stay') ? text.undecided : text.stayed);
  lines.push(...text.moments.filter(([f]) => has(f)).slice(0, 3).map(([, l]) => l));
  lines.push(text.last);
  return { title: text.title, lines };
}
