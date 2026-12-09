import { useEffect, useState } from 'react'
import { getSupportProfile } from '../backend/cloudRegistration'
import { resumeLabel } from '../game/sceneLibrary'
import type { GameSave } from '../game/types'

type SupportKind = 'Chat with Admin' | 'Report a Problem' | 'Feedback & Suggestions'
export function supportLink(number: string, message: string): string | null {
  const digits = number.trim().replace(/^\+/, '')
  return /^[1-9]\d{7,14}$/.test(digits) ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null
}
export function SupportSettings({ save }: { save: GameSave }) {
  const [loaded, setLoaded] = useState<{ requestId: string; profile: { public_player_id: string; display_name: string | null } | null } | null>(null)
  const profile = loaded && loaded.requestId === save.cloudRegistrationRequest ? loaded.profile : null
  const [kind, setKind] = useState<SupportKind | null>(null)
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('')
  useEffect(() => {
    let active = true
    const requestId = save.cloudRegistrationRequest
    if (requestId) void getSupportProfile(requestId).then(value => { if (active) setLoaded({ requestId, profile: value }) }).catch(() => { if (active) setLoaded({ requestId, profile: null }) })
    return () => { active = false }
  }, [save.cloudRegistrationRequest])
  const playerId = profile?.public_player_id ?? 'Unavailable (offline or registration pending)'
  const version = import.meta.env.VITE_GAME_VERSION || 'V12'
  const message = `GREYHAVEN — ${kind ?? 'Support'}\nPlayer ID: ${playerId}\nPlayer name: ${profile?.display_name || 'Not set'}\nProgress: ${resumeLabel(save)}\nGame version: ${version}\nDescription: ${description.trim() || '(none provided)'}`
  const link = supportLink(import.meta.env.VITE_WHATSAPP_SUPPORT_NUMBER || '', message)
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setStatus('Copied. No message has been sent.') }
    catch { setStatus('Copy unavailable. Select the text and copy it manually.') }
  }
  return <>
    <p className="section-caption">PLAYER PROFILE & SUPPORT</p>
    <div className="settings-group">
      <div className="settings-row"><span className="setting-copy"><strong>Player Profile</strong><small>{profile?.display_name || 'Name not set'} · {playerId}</small></span></div>
      <button className="settings-row setting-action" disabled={!profile} onClick={() => void copy(playerId)}>Copy Player ID</button>
      {(['Chat with Admin', 'Report a Problem', 'Feedback & Suggestions'] as const).map(label => <button key={label} className="settings-row setting-action" onClick={() => { setKind(label); setStatus('') }}>{label}</button>)}
      <div className="settings-row">Game Version: {version}</div>
      <details className="settings-row"><summary>Privacy Notice</summary><p>Your reviewed message contains your player ID, name, progress, version and description. Opening WhatsApp does not send it; WhatsApp handles information under its own privacy policy. Do not include passwords or sensitive information.</p></details>
    </div>
    {kind && <article className="utility-card"><h2>{kind}</h2><label htmlFor="support-description">Description</label><textarea id="support-description" className="note-editor" value={description} maxLength={2000} onChange={event => setDescription(event.target.value)}/><label htmlFor="support-preview">Review your message</label><textarea id="support-preview" className="note-editor" readOnly value={message}/><button className="choice" onClick={() => void copy(message)}>Copy message</button>{link ? <a className="choice" href={link} target="_blank" rel="noopener noreferrer">Open WhatsApp</a> : <p>WhatsApp support is not configured. You can still copy the message.</p>}<p>Opening WhatsApp does not send your message.</p><button className="choice" onClick={() => setKind(null)}>Close</button></article>}
    {status && <p role="status">{status}</p>}
  </>
}


