import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { CHARACTERS } from '../narrative/characters';
import { callLog } from '../media/callLog';
import { avatarThenUrl } from '../media/registry';
import type { CharacterId } from '../engine/types';
import type { useGame } from '../state/useGame';

/** Contacts and a small contact card. The card shows only what the player has seen: name, picture, calls — no roles or relationships. */
export function ContactsScreen({ game, onOpen }: { game: ReturnType<typeof useGame>; onOpen: (id: string) => void }) {
  const [card, setCard] = useState<CharacterId | null>(null);
  if (card) {
    const calls = callLog(game.state).filter((e) => e.from === card);
    const chat = game.state.convs[card]?.unlocked;
    const then = avatarThenUrl(game.state, card);
    return (
      <div className="list-screen contact-card">
        <button className="back" onClick={() => setCard(null)} aria-label="Back">‹ Contacts</button>
        <div className="card-head"><Avatar id={card} size={112} /><h1>{CHARACTERS[card].name}</h1></div>
        {chat && <button className="btn" onClick={() => onOpen(card)}>Message</button>}
        {then && <figure className="then"><Avatar id={card} size={72} then /><figcaption className="muted small">Seven years ago</figcaption></figure>}
        <h2 className="muted small">Calls</h2>
        {calls.length === 0 ? <p className="muted small">No calls.</p> : calls.map((e) => <div key={e.nodeId} className={`row-sub call-row ${e.result}`}>{e.label} · {e.clock ?? ''}</div>)}
      </div>
    );
  }
  return (
    <div className="list-screen">
      <h1>Contacts</h1>
      {game.state.contacts.length === 0 && <p className="muted center">No saved contacts.</p>}
      {game.state.contacts.map((id) => (
        <button key={id} className="row" onClick={() => setCard(id)}>
          <Avatar id={id} /><div className="row-main"><div className="row-title">{CHARACTERS[id].name}</div></div>
        </button>
      ))}
    </div>
  );
}
