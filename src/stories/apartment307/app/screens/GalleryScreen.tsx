import { MEDIA } from '../media/manifest';
import { MediaImage } from '../components/MediaImage';
import type { useGame } from '../state/useGame';
export function GalleryScreen({ game, onMedia }: { game: ReturnType<typeof useGame>; onMedia: (id: string) => void }) {
  return (
    <div className="list-screen">
      <h1>Gallery</h1>
      {game.state.media.length === 0 && <p className="muted center">Nothing saved yet.</p>}
      <div className="grid">
        {game.state.media.map((id) => { const a = MEDIA[id]; return (
          <button key={id} className="tile" onClick={() => onMedia(id)}>{a.type === 'image' ? <MediaImage id={id} variant="tile" /> : <span>🎙<small>{a.caption ?? 'Voice message'}</small></span>}</button>
        ); })}
      </div>
    </div>
  );
}
