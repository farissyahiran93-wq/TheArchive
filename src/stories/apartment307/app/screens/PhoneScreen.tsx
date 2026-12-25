import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { CallReplay } from '../components/CallReplay';
import { CHARACTERS } from '../narrative/characters';
import { callLog, type CallLogEntry } from '../media/callLog';
import { isKnown } from '../media/registry';
import type { useGame } from '../state/useGame';
import { loadSettings } from '../state/save';

const ICON = { answered: '↙', declined: '⤫', missed: '↙' } as const;
/** Phone → Recents: every call so far — answered, declined (rejected) and missed (rang out) — newest first. */
export function PhoneScreen({ game }: { game: ReturnType<typeof useGame>; onOpen?: (id: string) => void }) {
  const [open, setOpen] = useState<CallLogEntry | null>(null);
  const log = callLog(game.state);
  return (
    <div className="list-screen">
      <h1>Recents</h1>
      {log.length === 0 && <p className="muted center">No recent calls.</p>}
      {log.map((e) => (
        <button key={e.nodeId} className={`row call-row ${e.result}`} onClick={() => setOpen(e)}>
          <Avatar id={e.from} />
          <div className="row-main">
            <div className="row-title">{isKnown(game.state, e.from) ? CHARACTERS[e.from].name : 'Unknown'}</div>
            <div className="row-sub"><span className="call-icon" aria-hidden>{ICON[e.result]}</span> {e.result === 'answered' ? (e.video ? 'Video call' : 'Voice call') : e.result === 'declined' ? 'Declined' : 'Missed'} · {e.label.replace(/^.*· /, '')}</div>
          </div>
          <div className="row-meta">{e.clock ?? ''}</div>
        </button>
      ))}
      {open && <CallReplay entry={open} state={game.state} voices={loadSettings().voices} onClose={() => setOpen(null)} />}
    </div>
  );
}
