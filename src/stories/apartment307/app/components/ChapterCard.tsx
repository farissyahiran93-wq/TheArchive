import { PLANNED_CHAPTERS, CHAPTERS } from '../narrative';

/**
 * End-of-chapter card. It can always be dismissed ("Back to my phone") so players can reread conversations,
 * contacts and media while the next chapter is unavailable or before they continue; the home screen then shows
 * a small pill that brings the card back. `finished` = the last planned chapter is done.
 */
export function ChapterCard({ chapter, onContinue, onDismiss, finished }: { chapter: number; onContinue: () => void; onDismiss: () => void; finished?: boolean }) {
  const next = PLANNED_CHAPTERS.find((c) => c.number === chapter + 1);
  const available = CHAPTERS.some((c) => c.number === chapter + 1);
  const done = PLANNED_CHAPTERS.find((c) => c.number === chapter);
  return (
    <div className="chapter-card" role="dialog" aria-label={done ? `End of Chapter ${chapter}` : 'Chapter complete'}>
      {done && <><div className="eyebrow">End of Chapter {chapter}</div><h2>{done.title}</h2></>}
      {finished || !next ? <p className="muted">Thank you for playing.</p> : <p className="muted">Next: Chapter {next.number} — {next.title}</p>}
      {!finished && next && (available ? <button className="btn" onClick={onContinue}>Continue</button>
        : <p className="muted small">This chapter is still being written. Your progress is saved and will continue automatically when it's available.</p>)}
      <button className="btn ghost" onClick={onDismiss}>Back to my phone</button>
    </div>
  );
}
