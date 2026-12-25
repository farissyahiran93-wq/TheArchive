import { useState } from 'react';
import type { EndingSummary } from '../narrative/ending';

/** Shown instead of the chapter card after the last chapter: the story's ending, personalised by the player's choices. */
export function FinalCard({ summary, onDismiss, onNewGame }: { summary: EndingSummary; onDismiss: () => void; onNewGame: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="chapter-card final-card" role="dialog" aria-label="The end">
      <div className="eyebrow">The End</div>
      <h2>{summary.title}</h2>
      <ul className="final-lines">{summary.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      <p className="muted">Thank you for playing.</p>
      <button className="btn ghost" onClick={onDismiss}>Back to my phone</button>
      <button className={`btn ${confirm ? 'danger' : 'ghost'}`} onClick={() => (confirm ? onNewGame() : setConfirm(true))}>
        {confirm ? 'Tap again to erase this save and start over' : 'Start a new story'}
      </button>
    </div>
  );
}
