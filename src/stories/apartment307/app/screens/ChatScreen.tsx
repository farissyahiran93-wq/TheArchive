import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { CHARACTERS, CONVERSATIONS } from '../narrative/characters';
import { MEDIA } from '../media/manifest';
import { MediaImage } from '../components/MediaImage';
import type { useGame } from '../state/useGame';

export function ChatScreen({ game, convId, onBack, onMedia }: { game: ReturnType<typeof useGame>; convId: string; onBack: () => void; onMedia: (id: string) => void }) {
  const def = CONVERSATIONS[convId];
  const conv = game.state.convs[convId];
  const end = useRef<HTMLDivElement>(null);
  const choice = game.wait.type === 'choice' && game.wait.node.conv === convId ? game.wait : null;
  const input = game.wait.type === 'input' && game.wait.node.conv === convId ? game.wait.node : null;
  const [draft, setDraft] = useState('');
  const isDoc = def.kind === 'document';
  const typing = game.typing?.conv === convId ? game.typing : null;
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [conv?.messages.length, typing, choice]);
  const online = def.subtitle ? def.subtitle : def.kind === 'group' ? def.members.map((m) => CHARACTERS[m].short).join(', ') : typing ? 'typing…' : 'online';

  return (
    <div className={`chat ${isDoc ? 'doc' : ''}`}>
      <header className="chat-head">
        <button className="back" onClick={onBack} aria-label="Back">‹</button>
        <Avatar id={def.avatar} group={def.kind === 'group'} convId={convId} size={34} />
        <div><div className="row-title">{def.title}</div><div className="row-sub small">{online}</div></div>
      </header>
      <div className="chat-body">
        {conv?.messages.map((msg, i) => {
          if (msg.system) return <div key={msg.id} className="sys">{msg.text}</div>;
          const mine = msg.from === 'me';
          const prev = conv.messages[i - 1];
          const showName = def.kind === 'group' && !mine && prev?.from !== msg.from;
          const media = msg.media ? MEDIA[msg.media] : null;
          return (
            <div key={msg.id} className={`bubble-row ${mine ? 'mine' : ''} ${def.kind === 'group' && !mine ? 'group' : ''}`}>
              {def.kind === 'group' && !mine && (showName ? <Avatar id={msg.from} size={24} /> : <span className="avatar-gap" />)}
              <div className={`bubble ${mine ? 'mine' : ''}`}>
                {showName && <div className="sender" style={{ color: CHARACTERS[msg.from].color }}>{CHARACTERS[msg.from].short}</div>}
                {media && (media.type === 'audio'
                  ? <button className="voice" onClick={() => onMedia(media.id)}>▶ <span className="wave">▁▃▅▂▆▃▁▅▂▄▁▃▆▂</span> {media.duration ?? '0:41'}</button>
                  : <button className="thumb" onClick={() => onMedia(media.id)}><MediaImage id={media.id} variant="thumb" /></button>)}
                {msg.call && <div className="call-tag">{msg.call === 'voicemail' ? '📞 voicemail' : '📞 on call'}</div>}{msg.text && <div>{msg.text}</div>}
                {!isDoc && <div className="ts">{msg.clock ?? new Date(msg.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
              </div>
            </div>
          );
        })}
        {typing && <div className="bubble-row"><div className="bubble typing">{def.kind === 'group' && <span className="sender" style={{ color: CHARACTERS[typing.from as keyof typeof CHARACTERS].color }}>{CHARACTERS[typing.from as keyof typeof CHARACTERS].short} </span>}<span className="dots"><i /><i /><i /></span></div></div>}
        <div ref={end} />
      </div>
      <footer className="choices">
        {choice ? choice.options.map((o) => (
          <button key={o.id} className={`choice tone-${o.tone}`} onClick={() => game.pick(o.id, choice.node.id)}>{game.fill(o.text)}</button>
        )) : input ? (
          <form className="input-row" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { game.submit(draft); setDraft(''); } }}>
            <input autoFocus maxLength={20} placeholder={input.prompt} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={input.prompt} />
            <button className="send" disabled={!draft.trim()}>Send</button>
          </form>
        ) : <div className="composer">{isDoc ? '' : 'Message'}</div>}
      </footer>
    </div>
  );
}
