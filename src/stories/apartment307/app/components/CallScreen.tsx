import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, useDisplayName } from './Avatar';
import { CHARACTERS } from '../narrative/characters';
import type { CallLine, CharacterId } from '../engine/types';
import type { CallOutcome } from '../engine/runtime';
import { callSteps, textMs, type CallStep } from '../media/callScript';
import { callPosterUrl, callVideoAvailable, callVideoPath, callVoiceAvailable, CALL_MEDIA } from '../media/registry';
import { clearCallProgress, loadCallProgress, saveCallProgress } from '../media/callLog';
import { playEffect, startRingtone, unlockAudio } from '../media/sound';

/** An unanswered call stops ringing after this long and becomes a missed call (story arrives as voicemail). */
export const RING_MS = 30_000;

export interface CallScreenProps {
  nodeId: string; callId: string; from: CharacterId; video?: boolean; lines: CallLine[];
  fill: (t: string) => string; speed: number; sound: boolean; voices: boolean;
  onEnd: (outcome: CallOutcome, picks: Record<number, string>) => void;
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Incoming voice/video call.
 * - Ringing: ringtone, Answer / Decline, rings out after 30 s (missed). Declined and missed stay distinct.
 * - Connected: the caller's lines play one at a time (recorded voice or video when installed, otherwise text timing),
 *   each shown as a subtitle when it starts. At every player line the call waits: the player picks a reply and presses
 *   Send, then the call continues with the lines that follow that reply.
 * - Never blocks the story: missing, broken or blocked media falls back to text; progress survives a reload.
 */
export function CallScreen(p: CallScreenProps) {
  const resumeFrom = useMemo(() => loadCallProgress(p.nodeId), [p.nodeId]);
  const [phase, setPhase] = useState<'ringing' | 'connected' | 'ended'>(resumeFrom ? 'connected' : 'ringing');
  const [needsTap, setNeedsTap] = useState(!!resumeFrom); // after a reload, audio needs a tap before it may play
  const [picks, setPicks] = useState<Record<number, string>>(resumeFrom?.picks ?? {});
  const [pos, setPos] = useState(resumeFrom?.pos ?? 0);   // steps[0..pos-1] are finished; steps[pos] is current
  const [sel, setSel] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [issue, setIssue] = useState<null | 'blocked' | 'failed' | 'vfailed'>(null);
  const [voiceOn, setVoiceOn] = useState(true);       // turned off for the rest of the call after a failure (Retry turns it back on)
  const [videoOn, setVideoOn] = useState(true);
  const [elapsed, setElapsed] = useState(resumeFrom?.elapsed ?? 0);
  const [retry, setRetry] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ended = useRef(false);
  const name = useDisplayName(p.from);
  // Callbacks and settings arrive as fresh props on every render; effects read them through refs so a re-render never
  // restarts the ringtone or the line that is playing.
  const props = useRef(p); props.current = p;
  const picksRef = useRef(picks); picksRef.current = picks;

  const steps = useMemo(() => callSteps(p.callId, p.lines, picks), [p.callId, p.lines, picks]);
  const cur: CallStep | undefined = steps[pos];
  const done = pos >= steps.length;
  const useVoice = p.voices && voiceOn && callVoiceAvailable(p.callId);
  const useVideo = !!p.video && videoOn && callVideoAvailable(p.callId);
  const live = phase === 'connected' && !paused && !needsTap;

  const finish = useCallback((o: CallOutcome) => {
    if (ended.current) return;
    ended.current = true;
    audioRef.current?.pause(); videoRef.current?.pause();
    clearCallProgress();
    playEffect('end', props.current.sound);
    setPhase('ended');
    props.current.onEnd(o, picksRef.current);
  }, []);

  // ---- ringing: ringtone + 30 s ring-out
  useEffect(() => {
    if (phase !== 'ringing') return;
    const stop = startRingtone(p.sound);
    const t = setTimeout(() => finish('missed'), RING_MS);
    return () => { stop(); clearTimeout(t); };
  }, [phase, p.sound, finish]);

  // ---- progress survives a reload (kept outside the save so it can never damage it)
  useEffect(() => { if (phase === 'connected') saveCallProgress({ node: p.nodeId, pos, picks, elapsed }); }, [phase, pos, picks, elapsed, p.nodeId]);

  // ---- call duration
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [live]);

  // ---- leaving the tab pauses the call; coming back shows Resume (browsers may refuse to restart audio on their own)
  useEffect(() => {
    const onVis = () => { if (document.hidden && phase === 'connected') { setPaused(true); audioRef.current?.pause(); videoRef.current?.pause(); } };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [phase]);

  const next = useCallback((from: number) => setPos((q) => (q === from ? q + 1 : q)), []);

  // ---- voice / text playback of the current caller line
  useEffect(() => {
    if (!live || !cur || cur.k !== 'npc' || useVideo) return;
    const at = pos;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fallback = () => { timer = setTimeout(() => next(at), textMs(props.current.fill(cur.text), props.current.speed, at === 0)); };
    const a = audioRef.current;
    if (useVoice && a) {
      a.onended = () => setTimeout(() => next(at), 250);
      a.onerror = () => { setIssue('failed'); setVoiceOn(false); };
      a.src = cur.audio;
      a.currentTime = 0;
      void a.play().catch((e: unknown) => {
        if ((e as { name?: string })?.name === 'NotAllowedError') { setIssue('blocked'); setNeedsTap(true); }
        else { setIssue('failed'); setVoiceOn(false); }
      });
    } else fallback();
    return () => { if (timer) clearTimeout(timer); if (a) { a.onended = null; a.onerror = null; a.pause(); } };
  }, [live, pos, cur, useVoice, useVideo, next, retry]);

  // ---- video: one clip per segment (the caller's lines between two replies); subtitles follow the clip's time
  const segKey = cur?.k === 'npc' ? `${cur.seg}:${cur.segOpt ?? ''}` : null;
  const segRange = useMemo(() => {
    if (!segKey) return null;
    const idx = steps.map((s, i) => (s.k === 'npc' && `${s.seg}:${s.segOpt ?? ''}` === segKey ? i : -1)).filter((i) => i >= 0);
    const first = steps[idx[0]] as Extract<CallStep, { k: 'npc' }>;
    return { a: idx[0], b: idx[idx.length - 1], seg: first.seg, opt: first.segOpt };
  }, [segKey, steps]);
  useEffect(() => {
    const v = videoRef.current;
    if (!live || !useVideo || !v || !segRange) return;
    const src = callVideoPath(p.callId, segRange.seg, segRange.opt);
    if (!v.src.endsWith(src)) { v.src = src; v.currentTime = 0; }
    const segSteps = steps.slice(segRange.a, segRange.b + 1) as Extract<CallStep, { k: 'npc' }>[];
    const cues = CALL_MEDIA[p.callId]?.video?.cues?.[segRange.seg];
    const weights = segSteps.map((s) => 1 + s.text.length);
    const total = weights.reduce((x, y) => x + y, 0);
    const onTime = () => {
      let k = 0;
      if (cues?.length) { while (k + 1 < segSteps.length && v.currentTime >= (cues[k + 1] ?? Infinity)) k++; }
      else if (v.duration > 0) { let acc = 0; const t = (v.currentTime / v.duration) * total; while (k + 1 < segSteps.length && t >= (acc += weights[k])) k++; }
      setPos((q) => Math.max(q, segRange.a + k));
    };
    const onEnded = () => setPos((q) => Math.max(q, segRange.b + 1));
    const onError = () => { setIssue('vfailed'); setVideoOn(false); };
    v.addEventListener('timeupdate', onTime); v.addEventListener('ended', onEnded); v.addEventListener('error', onError);
    void v.play().catch((e: unknown) => { if ((e as { name?: string })?.name === 'NotAllowedError') { setIssue('blocked'); setNeedsTap(true); } else onError(); });
    return () => { v.removeEventListener('timeupdate', onTime); v.removeEventListener('ended', onEnded); v.removeEventListener('error', onError); v.pause(); };
  }, [live, useVideo, segRange, steps, p.callId, retry]);

  // ---- actions (each guarded so double taps can't repeat them)
  const answer = () => {
    if (phase !== 'ringing' || ended.current) return;
    unlockAudio(audioRef.current);
    if (useVideo && videoRef.current) { const v = videoRef.current; v.src = callVideoPath(p.callId, 1); void v.play().catch(() => undefined); }
    setPhase('connected');
  };
  const resume = () => {
    unlockAudio(audioRef.current);
    setNeedsTap(false); setPaused(false);
    if (issue === 'blocked') setIssue(null);
    setRetry((n) => n + 1);
  };
  const send = (step: Extract<CallStep, { k: 'reply' }>) => {
    if (steps[pos] !== step) return;
    const opt = step.options.length > 1 ? sel : step.options[0].id;
    if (!opt) return;
    if (step.options.length > 1 || p.lines[step.i]?.options?.length) setPicks((x) => ({ ...x, [step.i]: opt }));
    setSel(null);
    setPos((q) => (q === pos ? q + 1 : q));
  };
  const showAll = () => { // read the rest as text: jumps to the next decision point (never past it)
    let q = pos;
    while (q < steps.length && steps[q].k === 'npc') q++;
    audioRef.current?.pause(); videoRef.current?.pause();
    setPos(q);
  };

  // lines on screen: everything finished, plus the caller line that is playing now
  const visible = steps.slice(0, Math.min(steps.length, cur?.k === 'npc' ? pos + 1 : pos));
  const poster = p.video ? callPosterUrl(p.callId) : null;
  const c = CHARACTERS[p.from];
  return (
    <div className={`call ${p.video ? 'video' : ''} phase-${phase}`} role="dialog" aria-label={`${phase === 'ringing' ? 'Incoming call from' : 'Call with'} ${name}`}>
      <audio ref={audioRef} preload="none" />
      {p.video && <video ref={videoRef} className={`call-video ${useVideo && phase !== 'ringing' ? 'on' : ''}`} playsInline preload="none" poster={poster ?? undefined} muted={false} />}
      <div className="call-top">
        <div className={phase === 'ringing' ? 'ring-pulse' : ''}><Avatar id={p.from} size={84} /></div>
        <div className="call-name">{name}</div>
        <div className="muted">{phase === 'ringing' ? (p.video ? 'Incoming video call…' : 'Incoming call…') : `${p.video ? 'Video call' : 'Voice call'} · ${mmss(elapsed)}${paused ? ' · paused' : ''}`}</div>
      </div>
      {phase !== 'ringing' && <div className="call-lines" aria-live="polite">{visible.map((s) => s.k === 'npc'
        ? <div key={s.key} className="call-line"><b>{CHARACTERS[s.from].short || c.short}</b> {p.fill(s.text)}</div>
        : <div key={s.key} className="call-line me"><b>You</b> {p.fill(s.options.find((o) => o.id === (picks[s.i] ?? 'send'))?.text ?? s.options[0].text)}</div>)}</div>}
      {phase === 'connected' && (issue || needsTap || paused) && (
        <div className="call-notice">
          {needsTap || paused ? <button className="btn" onClick={resume}>{issue === 'blocked' ? '🔊 Tap to play the call' : '▶ Resume call'}</button>
            : (issue === 'failed' || issue === 'vfailed') && <span>{issue === 'vfailed' ? 'Video' : 'Audio'} unavailable — showing subtitles. <button className="link-btn" onClick={() => { setIssue(null); setVoiceOn(true); setVideoOn(true); setRetry((n) => n + 1); }}>Retry</button></span>}
        </div>)}
      {phase === 'connected' && cur?.k === 'reply' && !needsTap && (
        <div className="call-reply">
          {cur.options.length > 1
            ? cur.options.map((o) => <button key={o.id} className={`choice ${sel === o.id ? 'sel' : ''}`} onClick={() => setSel(o.id)}>{p.fill(o.text)}</button>)
            : <div className="call-draft">{p.fill(cur.options[0].text)}</div>}
          <button className="send call-send" disabled={cur.options.length > 1 && !sel} onClick={() => send(cur)}>Send</button>
        </div>)}
      <div className="call-actions">
        {phase === 'ringing' ? <>
          <button className="call-btn decline" onClick={() => finish('declined')} aria-label="Decline">✕</button>
          <button className="call-btn accept" onClick={answer} aria-label="Answer">✆</button>
        </> : <>
          {phase === 'connected' && !done && cur?.k === 'npc' && <button className="call-btn small" onClick={showAll} aria-label="Show the rest as text">≡</button>}
          {phase === 'connected' && !done && !needsTap && <button className="call-btn small" onClick={() => { if (paused) resume(); else { setPaused(true); audioRef.current?.pause(); videoRef.current?.pause(); } }} aria-label={paused ? 'Resume' : 'Pause'}>{paused ? '▶' : '❚❚'}</button>}
          <button className="call-btn decline" onClick={() => finish('answered')} disabled={!done || phase !== 'connected'} aria-label="End call">{done ? '✕' : '…'}</button>
        </>}
      </div>
    </div>
  );
}
