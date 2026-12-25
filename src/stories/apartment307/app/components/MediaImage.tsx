import { useEffect, useState } from 'react';
import { MEDIA } from '../media/manifest';
import { assetUrl } from '../media/registry';

/**
 * Story image with a built-in fallback. Placeholders never touch the network; an installed file that is missing,
 * invalid or corrupted shows a neutral card ("Image unavailable") with a Retry control instead of a broken image.
 * The card only repeats the caption/description the player has already received, so it can never spoil anything.
 */
export function MediaImage({ id, variant }: { id: string; variant: 'thumb' | 'tile' | 'full' }) {
  const a = MEDIA[id];
  const url = assetUrl(id);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setState('loading'); setAttempt(0); }, [url]);
  const retry = (e: { stopPropagation: () => void }) => { e.stopPropagation(); setAttempt((n) => n + 1); setState('loading'); };
  if (!url || state === 'error') {
    const failed = !!url;
    if (variant === 'full') return (
      <div className="placeholder big"><span>🖼</span><p>{a.description}</p>
        {failed && <p className="media-err">Image unavailable. <u role="button" tabIndex={0} className="link-btn" onClick={retry} onKeyDown={(e) => e.key === "Enter" && retry(e)}>Retry</u></p>}</div>);
    return (
      <div className={`placeholder ph-${variant}`}><span>🖼</span><small>{a.caption ?? 'Photo'}{variant === 'thumb' ? ' · tap to view' : ''}</small>
        {failed && <small className="media-err">Image unavailable · <u role="button" tabIndex={0} className="link-btn" onClick={retry} onKeyDown={(e) => e.key === "Enter" && retry(e)}>Retry</u></small>}</div>);
  }
  return <img className={`media-img mi-${variant} ${state === 'loading' ? 'loading' : ''}`} src={attempt ? `${url}?retry=${attempt}` : url} alt={a.description}
    style={variant === 'thumb' && a.aspect ? { aspectRatio: a.aspect } : undefined}
    loading={variant === 'full' ? 'eager' : 'lazy'} decoding="async" onLoad={() => setState('ok')} onError={() => setState('error')} />;
}

/** Voice note player: opening the viewer loads only the file's header, so the player shows the real length (e.g. 0:13)
 *  instead of 0:00; the audio itself loads when the player presses play. The transcript stays available whatever happens. */
export function MediaAudio({ id }: { id: string }) {
  const url = assetUrl(id);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setError(false); setAttempt(0); }, [url]);
  if (!url) return <div className="placeholder big"><span>🎙</span><p>{MEDIA[id].description}</p></div>;
  if (error) return (
    <div className="placeholder big" onClick={(e) => e.stopPropagation()}><span>🎙</span><p className="media-err">Audio unavailable — the transcript is below.</p>
      <button className="btn" onClick={() => { setError(false); setAttempt((n) => n + 1); }}>Retry</button></div>);
  return <audio key={attempt} controls preload="metadata" src={attempt ? `${url}?retry=${attempt}` : url} onClick={(e) => e.stopPropagation()} onError={() => setError(true)} />;
}
