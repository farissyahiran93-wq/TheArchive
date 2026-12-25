import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ackChapter, advance, choose, deliver, finishCall, jumpToScene, markRead, newGame, submitInput, type GameState, type Wait, type CallOutcome } from '../engine/runtime';
import { SCENES } from '../narrative';
import { fillTokens } from '../narrative/dates';
import { loadGame, saveGame, type Settings } from './save';
import { CHARACTERS } from '../narrative/characters';
import { playEffect } from '../media/sound';
import { clearCallProgress } from '../media/callLog';

export interface Banner { conv: string; from: string; text: string; key: number }

/**
 * Pacing at Normal speed (all divided by the Message speed setting). The typing time itself comes from the engine
 * (`Wait.delay`: the message's own `delay`, else `defaultDelay(text)` — longer lines take longer to type).
 */
export const PACE = {
  /** after the player's own message: the other person reads it before starting to type */
  readMs: 800,
  /** the story moves to a different conversation within a scene */
  switchMs: 2000,
  /** a scene has ended (e.g. the parcel is collected, the coffee arrives): quiet before the next scene or chapter card */
  sceneGapMs: 3000,
};

export function useGame(settings: Settings) {
  const [state, setState] = useState<GameState>(() => loadGame() ?? newGame());
  const [openConv, setOpenConv] = useState<string | null>(null);
  const [typing, setTyping] = useState<{ conv: string; from: string } | null>(null);
  const [banner, setBanner] = useState<Banner | null>(null);
  /** index of the last scene whose end-of-scene pause has passed (-1: none yet in this session) */
  const [gapReleased, setGapReleased] = useState(-1);
  /** conversation of the last message shown (NPC or player), to pause when the story moves to another chat */
  const lastConv = useRef<string | null>(null);
  /** when the pending message started waiting, so re-renders (e.g. opening the chat) don't restart its typing time */
  const pendingSince = useRef<{ id: string; t0: number } | null>(null);

  // automatic save after every change
  useEffect(() => { saveGame(state); }, [state]);

  const adv = useCallback((s: GameState) => advance(s, SCENES, openConv, { gapReleased }), [openConv, gapReleased]);
  const { state: advanced, wait } = useMemo(() => adv(state), [adv, state]);
  useEffect(() => { if (JSON.stringify(advanced) !== JSON.stringify(state)) setState(advanced); }, [advanced, state]);

  const ping = useCallback(() => playEffect('message', settings.sound), [settings.sound]);

  const fill = useCallback((t: string, s: GameState = state) => fillTokens(t, s), [state]);

  // deliver pending messages: an optional pause (the player just replied, or the story changed chat), then the typing
  // indicator for the message's typing time, then the message itself
  useEffect(() => {
    if (wait.type !== 'msg') { setTyping(null); return; }
    const { node, loc } = wait;
    if (pendingSince.current?.id !== node.id) pendingSince.current = { id: node.id, t0: Date.now() };
    const prev = state.convs[node.conv]?.messages.at(-1);
    const pause = lastConv.current && lastConv.current !== node.conv ? PACE.switchMs : prev?.from === 'me' ? PACE.readMs : 0;
    const pauseMs = pause / settings.speed;
    const typeMs = Math.max(250, wait.delay) / settings.speed;
    const elapsed = Date.now() - pendingSince.current.t0;
    let t2: ReturnType<typeof setTimeout> | undefined;
    const arrive = () => {
      setTyping(null);
      pendingSince.current = null; lastConv.current = node.conv;
      setState((s) => { const a = adv(s).state; return deliver(a, SCENES, loc, openConv, (x) => fillTokens(x, a)); });
      if (openConv !== node.conv) {
        ping();
        setBanner({ conv: node.conv, from: CHARACTERS[node.from].short, text: node.text ? fill(node.text) : '📎 Attachment', key: Date.now() });
      }
    };
    const startTyping = () => { setTyping({ conv: node.conv, from: node.from }); t2 = setTimeout(arrive, Math.max(0, typeMs - Math.max(0, elapsed - pauseMs))); };
    if (elapsed < pauseMs) setTyping(null);
    const t1 = setTimeout(startTyping, Math.max(0, pauseMs - elapsed));
    return () => { clearTimeout(t1); if (t2) clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wait.type === 'msg' ? wait.node.id : wait.type, openConv, settings.speed]);

  // end of a scene: stay quiet for a moment, then let the next scene (or the chapter card) begin
  const gapScene = wait.type === 'gap' ? wait.scene : null;
  useEffect(() => {
    if (gapScene === null) return;
    // the scene pause already separates the scenes, so the next scene's first chat gets no extra 'switch' pause
    const t = setTimeout(() => { lastConv.current = null; setGapReleased(gapScene); }, PACE.sceneGapMs / settings.speed);
    return () => clearTimeout(t);
  }, [gapScene, settings.speed]);

  const openWait = wait.type === 'open' ? wait.conv : null;
  useEffect(() => {
    if (!openWait) return;
    const note = state.convs[openWait]?.messages.find((x) => x.system)?.text ?? 'New conversation';
    ping(); setBanner({ conv: openWait, from: '', text: note, key: Date.now() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openWait]);

  useEffect(() => { if (banner) { const t = setTimeout(() => setBanner(null), 4000); return () => clearTimeout(t); } }, [banner]);
  useEffect(() => { if (openConv) setState((s) => markRead(s, openConv)); }, [openConv, state.convs[openConv ?? '']?.messages.length]);

  const withLoc = (fn: (a: GameState, w: Wait) => GameState) => setState((s) => {
    const r = adv(s);
    return fn(r.state, r.wait);
  });

  /** Conversation where the story is waiting on the player's reply (choice or typed answer). */
  const replyConv = wait.type === 'choice' || wait.type === 'input' ? wait.node.conv : null;

  return {
    state, wait, replyConv, openConv, setOpenConv, typing, banner, setBanner, fill,
    /** `nodeId` is the choice the button belonged to: a second tap that lands after the story has moved on is ignored. */
    pick: (optionId: string, nodeId?: string) => withLoc((a, w) => { if (w.type === 'choice' && (!nodeId || w.node.id === nodeId)) { lastConv.current = w.node.conv; return choose(a, SCENES, w.loc, optionId, (t, s) => fillTokens(t, s)); } return a; }),
    submit: (value: string) => withLoc((a, w) => { if (w.type === 'input') { lastConv.current = w.node.conv; return submitInput(a, SCENES, w.loc, value); } return a; }),
    /** `nodeId` guards against a late tap for a call that has already ended; `picks` are the replies sent during the call. */
    endCall: (outcome: CallOutcome, picks: Record<number, string> = {}, nodeId?: string) =>
      withLoc((a, w) => w.type === 'call' && (!nodeId || w.node.id === nodeId) ? finishCall(a, SCENES, w.loc, outcome, (t) => fillTokens(t, a), picks) : a),
    ackChapter: (n: number) => setState((s) => ackChapter(s, n)),
    reset: () => { setOpenConv(null); clearCallProgress(); lastConv.current = null; setGapReleased(-1); setState(newGame()); },
    devJump: (idx: number) => { lastConv.current = null; setGapReleased(idx - 1); setState((s) => jumpToScene(s, idx, SCENES)); },
  };
}
