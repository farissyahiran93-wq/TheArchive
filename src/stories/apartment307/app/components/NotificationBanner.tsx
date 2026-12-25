import type { Banner } from '../state/useGame';
import { CONVERSATIONS } from '../narrative/characters';
import { Avatar } from './Avatar';
export function NotificationBanner({ banner, onTap }: { banner: Banner; onTap: () => void }) {
  const conv = CONVERSATIONS[banner.conv];
  return (
    <button key={banner.key} className="banner" onClick={onTap}>
      <div className="banner-app"><Avatar id={conv.avatar} group={conv.kind === 'group'} convId={conv.id} size={18} /> MESSAGES · now</div>
      <div className="banner-title">{conv.kind === 'group' ? `${conv.title} · ${banner.from}` : conv.title}</div>
      <div className="banner-text">{banner.text}</div>
    </button>
  );
}
