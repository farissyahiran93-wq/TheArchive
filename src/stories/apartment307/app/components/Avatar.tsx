import { useEffect, useState } from 'react';
import { CHARACTERS } from '../narrative/characters';
import type { CharacterId } from '../engine/types';
import { AVATARS, avatarThenUrl, avatarUrl, groupIconUrl, isKnown } from '../media/registry';
import { useGameState } from './GameContext';

/**
 * Character / group picture. Uses the approved portrait from the media registry when it is installed and the character
 * is known to the player; otherwise the initial on the character's colour ("?" while still unknown). A file that fails
 * to load silently falls back to the initial — never a broken image.
 */
export function Avatar({ id, size = 40, group, convId, then }: { id: CharacterId; size?: number; group?: boolean; convId?: string; then?: boolean }) {
  const s = useGameState();
  const c = CHARACTERS[id];
  const known = group || isKnown(s, id);
  const url = group ? (convId ? groupIconUrl(convId) : null) : then ? avatarThenUrl(s, id) : avatarUrl(s, id);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => { setFailed(null); }, [url]);
  const label = group ? '◎' : !known ? '?' : id === 'system' ? '🔒' : c.short.slice(0, 1);
  const bg = group ? '#2a3140' : known ? c.color : '#3a3f4a';
  return (
    <div className="avatar" style={{ width: size, height: size, background: bg, fontSize: size * 0.42 }} aria-label={known ? c.name : 'Unknown'}>
      {url && failed !== url
        ? <img className="avatar-img" src={url} alt="" loading="lazy" decoding="async" style={{ objectPosition: AVATARS[id]?.focus ?? '50% 35%' }} onError={() => setFailed(url)} />
        : label}
    </div>
  );
}

/** Name to show for a character, hiding anyone the player hasn't met yet. */
export function useDisplayName(id: CharacterId) {
  const s = useGameState();
  return isKnown(s, id) ? CHARACTERS[id].name : 'Unknown';
}
