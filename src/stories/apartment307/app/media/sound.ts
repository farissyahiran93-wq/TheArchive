/**
 * Small sound helpers shared by the phone UI. Every function fails silently: a blocked or missing audio device must
 * never stop the story. Recorded effects from the registry (SFX) are used when available, otherwise a synthesised tone.
 */
import { sfxUrl } from './registry';

let ctx: AudioContext | null = null;
function context(): AudioContext | null {
  try { ctx ??= new AudioContext(); return ctx; } catch { return null; }
}

/** A zero-length WAV: playing it inside a tap "unlocks" an audio element on iOS/Safari for later programmatic play(). */
export const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

/** Call inside a user gesture (Answer, Resume): resumes the shared AudioContext and unlocks the given elements. */
export function unlockAudio(...els: (HTMLMediaElement | null | undefined)[]) {
  try { void context()?.resume(); } catch { /* ignore */ }
  for (const el of els) {
    if (!el || el.tagName !== 'AUDIO') continue;
    try { if (!el.src) { el.src = SILENT_WAV; void el.play().catch(() => undefined); } } catch { /* ignore */ }
  }
}

function tone(freqs: number[], dur: number, gain = 0.05) {
  const c = context();
  if (!c || c.state !== 'running') return false; // autoplay policy: stay silent rather than queue sounds
  try {
    const g = c.createGain(); g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    g.connect(c.destination);
    for (const f of freqs) { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); o.stop(c.currentTime + dur + 0.02); }
    return true;
  } catch { return false; }
}

/** One-shot effect: recorded file if installed, else a synthesised tone. */
export function playEffect(kind: 'end' | 'message', enabled: boolean) {
  if (!enabled) return;
  const url = sfxUrl(kind);
  if (url) { try { const a = new Audio(url); a.volume = 0.6; void a.play().catch(() => (kind === 'end' ? tone([480], 0.25) : tone([880], 0.18))); return; } catch { /* fall through */ } }
  if (kind === 'end') tone([480], 0.25); else tone([880], 0.18);
}

/** Starts the incoming-call ringtone; returns a stop function. Silent when sounds are off or the browser blocks audio. */
export function startRingtone(enabled: boolean): () => void {
  if (!enabled) return () => undefined;
  const url = sfxUrl('ring');
  if (url) {
    try {
      const a = new Audio(url); a.loop = true; a.volume = 0.5;
      let stopped = false; let fallback: (() => void) | null = null;
      void a.play().catch(() => { if (!stopped) fallback = synthRing(); });
      a.onerror = () => { if (!stopped && !fallback) fallback = synthRing(); };
      return () => { stopped = true; a.pause(); a.src = ''; fallback?.(); };
    } catch { /* fall through */ }
  }
  return synthRing();
}
function synthRing(): () => void {
  const ring = () => { tone([440, 480], 0.9, 0.035); };
  ring();
  const t = setInterval(ring, 3000);
  return () => clearInterval(t);
}
