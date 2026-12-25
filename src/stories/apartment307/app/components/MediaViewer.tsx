import { useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { MEDIA } from '../media/manifest';
import { MediaAudio, MediaImage } from './MediaImage';

/**
 * Full-size image with zoom and pan, so small text on documents can be read on a phone:
 * double-tap (or the Zoom button) toggles 2.5×; pinch zooms 1–4×; drag pans while zoomed; the wheel zooms on desktop.
 * Taps on the image never close the viewer — the ✕ or the dark background does.
 */
function ZoomImage({ id }: { id: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; s: number } | null>(null);
  const tap = useRef({ t: 0, x: 0, y: 0, moved: false });
  const clamp = (s: number, x: number, y: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || s <= 1) return { s: 1, x: 0, y: 0 };
    const mx = ((s - 1) * r.width) / 2, my = ((s - 1) * r.height) / 2;
    return { s, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };
  /** Zoom to scale s keeping the content under the client point (cx, cy) in place. */
  const zoomAt = (s: number, cx: number, cy: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
    setZ((p) => { const k = s / p.s; return clamp(s, px - (px - p.x) * k, py - (py - p.y) * k); });
  };
  const toggle = (cx: number, cy: number) => (z.s > 1 ? setZ({ s: 1, x: 0, y: 0 }) : zoomAt(2.5, cx, cy));
  const down = (e: RPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: z.s };
    }
    if (pts.current.size === 1) tap.current = { ...tap.current, x: e.clientX, y: e.clientY, moved: false };
  };
  const move = (e: RPointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (Math.hypot(e.clientX - tap.current.x, e.clientY - tap.current.y) > 8) tap.current.moved = true;
    if (pts.current.size === 2 && pinch.current) {
      const [a, b] = [...pts.current.values()];
      const s = Math.max(1, Math.min(4, (pinch.current.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d));
      zoomAt(s, (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pts.current.size === 1 && z.s > 1) {
      setZ((p) => clamp(p.s, p.x + e.clientX - prev.x, p.y + e.clientY - prev.y));
    }
  };
  const up = (e: RPointerEvent) => {
    pts.current.delete(e.pointerId);
    if (pts.current.size < 2) pinch.current = null;
    if (pts.current.size === 0 && !tap.current.moved) {
      const now = Date.now();
      if (now - tap.current.t < 320) { toggle(e.clientX, e.clientY); tap.current.t = 0; } else tap.current.t = now;
    }
  };
  return (
    <>
      <div className="zoom-box" ref={box} onClick={(e) => e.stopPropagation()} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onWheel={(e) => zoomAt(Math.max(1, Math.min(4, z.s * (e.deltaY < 0 ? 1.25 : 0.8))), e.clientX, e.clientY)}>
        <div className="zoom-inner" style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})` }}>
          <MediaImage id={id} variant="full" />
        </div>
      </div>
      <button className="zoom-btn" onClick={(e) => { e.stopPropagation(); const r = box.current?.getBoundingClientRect(); if (r) toggle(r.left + r.width / 2, r.top + r.height / 2); }}>
        {z.s > 1 ? 'Reset zoom' : 'Zoom'}
      </button>
    </>
  );
}

export function MediaViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const a = MEDIA[id];
  return (
    <div className="viewer" onClick={onClose} role="dialog">
      <button className="viewer-close" onClick={onClose}>✕</button>
      {a.type === 'audio' ? <MediaAudio id={id} /> : <ZoomImage id={id} />}
      {a.caption && <div className="viewer-caption">{a.caption}</div>}
      {a.transcript && <div className="transcript" onClick={(e) => e.stopPropagation()}><b>Transcript</b><p>{a.transcript}</p></div>}
    </div>
  );
}
