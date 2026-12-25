import { useState } from 'react';
import type { Settings } from '../state/save';
export function SettingsScreen({ settings, onChange, onReset }: { settings: Settings; onChange: (s: Settings) => void; onReset: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  return (
    <div className="list-screen settings">
      <h1>Settings</h1>
      <label>Message speed
        <select value={settings.speed} onChange={(e) => set('speed', Number(e.target.value))}>
          <option value={0.6}>Relaxed</option><option value={1}>Normal</option><option value={1.8}>Fast</option><option value={4}>Instant-ish</option>
        </select></label>
      <label>Text size
        <select value={settings.textSize} onChange={(e) => set('textSize', e.target.value as Settings['textSize'])}>
          <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
        </select></label>
      <label className="toggle">Notification &amp; call sounds <input type="checkbox" checked={settings.sound} onChange={(e) => set('sound', e.target.checked)} /></label>
      <label className="toggle">Character voices in calls <input type="checkbox" checked={settings.voices} onChange={(e) => set('voices', e.target.checked)} /></label>
      <p className="muted small">Subtitles are always shown. Calls without recorded voices play as text.</p>
      <label className="toggle">Reduced motion <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => set('reducedMotion', e.target.checked)} /></label>
      <p className="muted small">Your in-game progress saves automatically after every message and decision.</p>
      {!confirm ? <button className="btn danger" onClick={() => setConfirm(true)}>Start a new game</button>
        : <div className="confirm"><p>Erase all progress?</p><button className="btn danger" onClick={() => { setConfirm(false); onReset(); }}>Erase</button><button className="btn" onClick={() => setConfirm(false)}>Cancel</button></div>}
    </div>
  );
}
