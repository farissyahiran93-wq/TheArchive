import type { BondDelta, CharacterId, ChoiceOption, CompiledScene, Cond, Node, RelDelta, SceneDef, Step, Tone, CallLine } from './types';

function compileSteps(prefix: string, startConv: string, steps: Step[]): Node[] {
  const nodes: Node[] = [];
  let conv = startConv;
  const id = () => `${prefix}.n${nodes.length}`;

  const emit = (list: Step[]) => {
    for (const s of list) {
      switch (s.k) {
        case 'conv': conv = s.conv; break;
        case 'msg': nodes.push({ id: id(), k: 'msg', conv, from: s.from, text: s.text, media: s.media, delay: s.delay }); break;
        case 'sys': nodes.push({ id: id(), k: 'sys', conv, text: s.text }); break;
        case 'add': nodes.push({ id: id(), k: 'add', conv: s.conv }); break;
        case 'open': nodes.push({ id: id(), k: 'open', conv: s.conv, note: s.note }); conv = s.conv; break;
        case 'flag': nodes.push({ id: id(), k: 'flag', conv, set: s.set }); break;
        case 'contact': nodes.push({ id: id(), k: 'contact', conv, who: s.id }); break;
        case 'input': nodes.push({ id: id(), k: 'input', conv, field: s.field, prompt: s.prompt }); break;
        case 'time': nodes.push({ id: id(), k: 'time', conv, day: s.day, at: s.at }); break;
        case 'call': nodes.push({ id: `${prefix}.${s.id}`, k: 'call', conv, callId: s.id, from: s.from, video: s.video, lines: s.lines }); break;
        case 'if': {
          const startC = conv;
          const cond: Extract<Node, { k: 'cond' }> = { id: id(), k: 'cond', conv, cond: s.cond, elseTo: -1 };
          nodes.push(cond);
          emit(s.then);
          const jump: Extract<Node, { k: 'jump' }> = { id: id(), k: 'jump', conv, to: -1 };
          nodes.push(jump);
          cond.elseTo = nodes.length;
          conv = startC;
          emit(s.else ?? []);
          jump.to = nodes.length;
          conv = startC;
          break;
        }
        case 'choice': {
          const startC = conv;
          const choice: Extract<Node, { k: 'choice' }> = { id: `${prefix}.${s.id}`, k: 'choice', conv, choiceId: s.id, options: [] };
          nodes.push(choice);
          const jumps: Extract<Node, { k: 'jump' }>[] = [];
          for (const o of s.options) {
            conv = startC;
            choice.options.push({ id: o.id, tone: o.tone, text: o.text, rel: o.rel, bond: o.bond, flags: o.flags, requires: o.requires, to: nodes.length });
            emit(o.then);
            const j: Extract<Node, { k: 'jump' }> = { id: id(), k: 'jump', conv, to: -1 };
            nodes.push(j); jumps.push(j);
          }
          for (const j of jumps) j.to = nodes.length;
          conv = startC;
          break;
        }
      }
    }
  };
  emit(steps);
  nodes.push({ id: id(), k: 'end', conv });
  return nodes;
}

/** Flattens nested authoring steps into linear node lists with jumps (one main list + one per thread). */
export function compileScene(def: SceneDef): CompiledScene {
  return {
    def,
    nodes: compileSteps(def.id, def.startConv, def.steps),
    threads: (def.threads ?? []).map((t) => compileSteps(`${def.id}.${t.id}`, t.conv, t.steps)),
  };
}

// ---------- authoring helpers ----------
export const m = (from: CharacterId, text: string, extra: { media?: string; delay?: number } = {}): Step => ({ k: 'msg', from, text, ...extra });
export const sys = (text: string): Step => ({ k: 'sys', text });
export const inConv = (conv: string): Step => ({ k: 'conv', conv });
export const open = (conv: string, note?: string): Step => ({ k: 'open', conv, note });
export const add = (conv: string): Step => ({ k: 'add', conv });
export const flag = (set: string): Step => ({ k: 'flag', set });
export const when = (cond: Cond, then: Step[], otherwise?: Step[]): Step => ({ k: 'if', cond, then, else: otherwise });
export const contact = (id: CharacterId): Step => ({ k: 'contact', id });
export const askName = (prompt = 'Type your name'): Step => ({ k: 'input', field: 'name', prompt });
export const at = (day: string, time: string): Step => ({ k: 'time', day, at: time });
export const call = (id: string, from: CharacterId, lines: CallLine[], video = false): Step => ({ k: 'call', id, from, lines, video });
export const choice = (id: string, ...options: ChoiceOption[]): Step => ({ k: 'choice', id, options });
export const opt = (id: string, tone: Tone, text: string, then: Step[],
  extra: { rel?: RelDelta; bond?: BondDelta; flags?: string[]; requires?: Cond } = {}): ChoiceOption => ({ id, tone, text, then, ...extra });
/** A flirt option: only offered when the NPC is romance-eligible for this player; adds chemistry/attraction. */
export const flirt = (id: string, who: CharacterId, text: string, then: Step[], amount = 1, flags: string[] = []): ChoiceOption =>
  ({ id, tone: 'flirty', text, then, requires: `eligible:${who}`, bond: { [who]: { chemistry: amount, attraction: amount } }, flags: [...flags, `flirted_${who}`] });
/** Several consecutive messages from one speaker. */
export const ms = (from: CharacterId, ...texts: string[]): Step[] => texts.map((t) => m(from, t));
