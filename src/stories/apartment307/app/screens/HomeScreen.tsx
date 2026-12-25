import { formatClock } from '../engine/runtime';
import { PLANNED_CHAPTERS } from '../narrative';
import type { AppId } from '../App';
import type { useGame } from '../state/useGame';
const APPS: { id: AppId; label: string; icon: string }[] = [
  { id: 'messages', label: 'Messages', icon: '💬' }, { id: 'contacts', label: 'Contacts', icon: '👤' },
  { id: 'gallery', label: 'Gallery', icon: '🖼' }, { id: 'phone', label: 'Phone', icon: '📞' }, { id: 'settings', label: 'Settings', icon: '⚙' },
];
export function HomeScreen({ game, onApp, endOfChapter, onShowCard }: { game: ReturnType<typeof useGame>; onApp: (a: AppId) => void; endOfChapter?: number | null; onShowCard?: () => void }) {
  const unread = Object.values(game.state.convs).reduce((n, c) => n + (c.unlocked ? c.unread : 0), 0) || (game.replyConv ? 1 : 0);
  const story = game.state.convs && Object.keys(game.state.convs).length ? `${game.state.day}` : '';
  return (
    <div className="home">
      <div className="clock">{formatClock(game.state.minutes)}</div>
      <div className="date">{story || 'Monday'} · Ashbourne Residence</div>
      {Object.keys(game.state.convs).length === 0 && <div className="hint">Apartment 307<br /><span>Every neighbour has a story. Not everyone tells the truth.</span></div>}
      {endOfChapter != null && <button className="end-pill" onClick={onShowCard}>{endOfChapter === PLANNED_CHAPTERS[PLANNED_CHAPTERS.length - 1].number ? 'The End' : `End of Chapter ${endOfChapter}`} · tap to view</button>}
      <div className="dock">
        {APPS.map((a) => (
          <button key={a.id} className="app-icon" onClick={() => onApp(a.id)}>
            <span className="glyph">{a.icon}{a.id === 'messages' && unread > 0 && <span className="badge">{unread}</span>}</span>
            <span className="label">{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
