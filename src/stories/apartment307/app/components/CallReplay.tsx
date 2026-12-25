import { useEffect, useRef, useState } from 'react';
import { Avatar, useDisplayName } from './Avatar';
import { CHARACTERS } from '../narrative/characters';
import { CALL_BY_NODE, callVoiceAvailable } from '../media/registry';
import { audioForMessage } from '../media/callScript';
import type { CallLogEntry } from '../media/callLog';
import type { GameState } from '../engine/runtime';
import { unlockAudio } from '../media/sound';

/**
 * Replays a call from Phone → Recents: the transcript as it happened (or the voicemail), and — once recordings are
 * installed — the caller's voice line by line. Without recordings, or if a file fails, it stays a transcript.
 */
export function CallReplay({ entry, state, voices, onClose }: { entry: CallLogEntry; state: GameState; voices: boolean; onClose: () => void }) {
  const info = CALL_BY_NODE[entry.nodeId];
  const conv = state.convs[entry.conv];
  const msgs = entry.messageIds.map((id) => conv.messages.find((m) => m.id === id)!).filter(Boolean);
  const picks: Record<number, string> = {};
  for (const [k, v] of Object.entries(state.choices)) if (k.startsWith(`${entry.nodeId}#`)) picks[Number(k.split('#')[1])] = v;
  const tracks = msgs.map((m) => (m.from === 'me' ? null : audioForMessage(info.callId, info.lines, m.id.split('#')[1], picks)));
  const canPlay = voices && callVoiceAvailable(info.callId) && tracks.some(Boolean);
  const [playing, setPlaying] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const name = useDisplayName(entry.from);

  useEffect(() => {
    const a = audio.current;
    if (playing === null || !a) return;
    const url = tracks[playing];
    const step = () => { let n = playing + 1; while (n < tracks.length && !tracks[n]) n++; setPlaying(n < tracks.length ? n : null); };
    if (!url) { step(); return; }
    a.onended = step; a.onerror = () => { setFailed(true); setPlaying(null); };
    a.src = url; void a.play().catch(() => { setFailed(true); setPlaying(null); });
    return () => { a.onended = null; a.onerror = null; a.pause(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  return (
    <div className="viewer call-replay" role="dialog" aria-label={`Call with ${name}`}>
      <button className="viewer-close" onClick={onClose} aria-label="Close">✕</button>
      <audio ref={audio} preload="none" />
      <div className="replay-head"><Avatar id={entry.from} size={56} /><div><div className="row-title">{name}</div><div className="muted small">{entry.label}{entry.clock ? ` · ${entry.clock}` : ''}</div></div></div>
      {canPlay && !failed && (playing === null
        ? <button className="btn" onClick={() => { unlockAudio(audio.current); setPlaying(tracks.findIndex(Boolean)); }}>▶ Play {entry.result === 'answered' ? 'call' : 'voicemail'}</button>
        : <button className="btn" onClick={() => setPlaying(null)}>❚❚ Stop</button>)}
      {failed && <p className="media-err">Audio unavailable — transcript below. <button className="link-btn" onClick={() => setFailed(false)}>Retry</button></p>}
      {!canPlay && <p className="muted small">{entry.result === 'answered' ? 'Transcript' : 'Voicemail transcript'}</p>}
      <div className="call-lines">{msgs.map((m, i) => (
        <div key={m.id} className={`call-line ${m.from === 'me' ? 'me' : ''} ${playing === i ? 'now' : ''}`}><b>{m.from === 'me' ? 'You' : CHARACTERS[m.from].short}</b> {m.text}</div>
      ))}</div>
    </div>
  );
}
