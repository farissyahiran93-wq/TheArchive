import { Avatar } from '../components/Avatar';
import { CHARACTERS, CONVERSATIONS } from '../narrative/characters';
import type { useGame } from '../state/useGame';
export function MessagesScreen({ game, onOpen }: { game: ReturnType<typeof useGame>; onOpen: (id: string) => void }) {
  const list = Object.entries(game.state.convs).filter(([, c]) => c.unlocked)
    .sort((a, b) => (b[1].messages.at(-1)?.ts ?? 0) - (a[1].messages.at(-1)?.ts ?? 0));
  return (
    <div className="list-screen">
      <h1>Messages</h1>
      {list.length === 0 && <p className="muted center">No messages yet.</p>}
      {list.map(([id, c]) => {
        const def = CONVERSATIONS[id];
        const last = c.messages.at(-1);
        const typing = game.typing?.conv === id;
        const preview = typing ? 'typing…' : def.kind === 'document' ? (def.subtitle ?? '') : last ? `${last.from === 'me' ? 'You: ' : def.kind === 'group' && !last.system ? CHARACTERS[last.from].short + ': ' : ''}${last.text || '📎 Attachment'}` : '';
        return (
          <button key={id} className="row" onClick={() => onOpen(id)}>
            <Avatar id={def.avatar} group={def.kind === 'group'} convId={id} />
            <div className="row-main"><div className="row-title">{def.title}</div><div className={`row-sub ${typing ? 'accent' : ''}`}>{preview}</div></div>
            <div className="row-meta">{last?.clock ?? ''}{c.unread > 0 ? <span className="badge inline">{c.unread}</span> : game.replyConv === id && <span className="reply-dot">Your turn</span>}</div>
          </button>
        );
      })}
    </div>
  );
}
