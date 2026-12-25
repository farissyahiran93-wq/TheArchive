import { formatClock } from '../engine/runtime';
/** Shows the in-story clock, not the real one: time advances with the narrative. */
export function StatusBar({ minutes }: { minutes: number }) {
  return <div className="statusbar"><span>{formatClock(minutes)}</span><span>●●● 4G ▮</span></div>;
}
