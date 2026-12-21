import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { GameSave } from '../game/types'
import { phoneNotices, type PhoneNotice } from '../game/phonePresentation'
import { CharacterAvatar } from './CharacterAvatar'

export function PhoneNotifications({ save, onOpen, onDismiss, activeThread }: { save: GameSave; onOpen: (notice: PhoneNotice) => void; onDismiss?: (notice: PhoneNotice) => void; activeThread?: PhoneNotice['thread'] | null }) {
  const known = useRef<Set<string> | null>(null)
  const [queue, setQueue] = useState<PhoneNotice[]>([])
  const [drag, setDrag] = useState({ x: 0, y: 0 })
  const start = useRef<{ x: number; y: number } | null>(null)
  const notice = queue.find(item => item.thread !== activeThread)
  useEffect(() => {
    const current = phoneNotices(save)
    if (!known.current) { known.current = new Set(current.map(item => item.id)); return }
    const incoming = current.filter(item => !known.current!.has(item.id) && item.thread !== activeThread)
    current.forEach(item => known.current!.add(item.id))
    if (incoming.length) setQueue(items => incoming.reduce((next, item) => { const index = next.findIndex(current => current.thread === item.thread); return index < 0 ? [...next, item] : next.map((current, i) => i === index ? item : current) }, items))
  }, [save, activeThread])
  useEffect(() => {
    if (!activeThread) return
    queueMicrotask(() => setQueue(items => items.filter(item => item.thread !== activeThread)))
  }, [activeThread])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => { setQueue(items => items.filter(item => item.id !== notice.id)); setDrag({ x: 0, y: 0 }) }, 5000)
    return () => window.clearTimeout(timer)
  }, [notice])
  const call=save.chapter4
  if (call?.blueBoat&&!save.chapter5&&call.turn>=2&&(call.turn<4||call.turn===5||call.queue[0]?.id==='TA-S40-C8-NEXT-0')) return null
  if (!notice) return null
  const dismiss = (opened = false) => { if (!opened) onDismiss?.(notice); setQueue(items => items.filter(item => item.id !== notice.id)); setDrag({ x: 0, y: 0 }); start.current = null }
  return <aside className={`phone-notification-layer${activeThread ? ' thread-open' : ''}`} aria-label="Incoming notification" aria-live="polite">
    <div className="phone-notification" style={{ transform: `translate(${drag.x}px, ${Math.min(0, drag.y)}px)`, opacity: Math.max(.3, 1 - Math.max(Math.abs(drag.x), -drag.y) / 240) }} onPointerDown={event => { if ((event.target as HTMLElement).closest('.phone-notification-dismiss')) return; start.current = { x: event.clientX, y: event.clientY } }} onPointerMove={event => { if (start.current) setDrag({ x: event.clientX - start.current.x, y: event.clientY - start.current.y }) }} onPointerUp={event => { if (!start.current) return; const x = event.clientX - start.current.x, y = event.clientY - start.current.y; start.current = null; if (Math.abs(x) > 65 || y < -35) dismiss(); else setDrag({ x: 0, y: 0 }) }} onPointerCancel={() => { start.current = null; setDrag({ x: 0, y: 0 }) }}>
      <button className="phone-notification-open" aria-label={notice.title === 'Unknown number' ? 'Open unknown message' : `Open notification from ${notice.title}`} onClick={() => { onOpen(notice); dismiss(true) }}>{notice.avatar&&<CharacterAvatar character={notice.avatar} fallback={notice.avatar==='adrian'?'AE':notice.thread === 'group' ? 'FD' : '?'} className="notice-avatar"/>}<span><small>{notice.thread==='mail'?'EMAIL':'MESSAGES'} <time>now</time></small><strong>{notice.title}</strong><span>{notice.text}</span>{notice.id === 'OPEN-S03-FIRST-MESSAGE' && <small>Tap to open conversation</small>}</span></button>
      <button className="phone-notification-dismiss" aria-label="Dismiss notification" onClick={() => dismiss()}><X size={15}/></button>
    </div>
  </aside>
}
