import type { ChapterDef, CompiledScene, Node } from './types';
import { CHARACTERS, CONVERSATIONS } from '../narrative/characters';
import { MEDIA } from '../media/manifest';

export interface Issue { scene: string; node?: string; problem: string }

const COMPUTED = /^(!?)(male|female|eligible:\w+|\w+\.\w+\s*(>=|<=|>|<|==)\s*(-?\d+|\w+\.\w+))$/;
const DIM_NAMES = ['trust', 'friendship', 'chemistry', 'attraction', 'intimacy', 'tension'];
const NON_ROMANCE = ['emily', 'olivia', 'richard', 'margaret', 'shaw'];

/** Static narrative graph validation. Returns a list of problems (empty = valid). */
export function validateNarrative(chapters: ChapterDef[], scenes: CompiledScene[]): Issue[] {
  const issues: Issue[] = [];
  const ids = new Set<string>();
  // every flag that any scene can set (choices, flag nodes, call outcomes)
  const flagsSet = new Set<string>(['title_mr', 'title_ms']);
  const lists = (sc: CompiledScene) => [sc.nodes, ...sc.threads];
  for (const sc of scenes) for (const nodes of lists(sc)) for (const n of nodes) {
    if (n.k === 'flag') flagsSet.add(n.set);
    if (n.k === 'choice') n.options.forEach((o) => o.flags?.forEach((f) => flagsSet.add(f)));
    if (n.k === 'call') { flagsSet.add(`answered_${n.callId}`); flagsSet.add(`missed_${n.callId}`); }
  }
  const checkCond = (scene: string, node: string, cond: string) => {
    for (const part of cond.split('&').map((x) => x.trim())) {
      const c = part.replace(/^!/, '');
      if (COMPUTED.test(part)) {
        const who = c.startsWith('eligible:') ? c.slice(9) : c.includes('.') ? c.split('.')[0] : null;
        if (who && !(who in CHARACTERS)) issues.push({ scene, node, problem: `condition on unknown character ${who}` });
        for (const ref of c.match(/\w+\.\w+/g) ?? []) {
          const [w, d] = ref.split('.');
          if (!(w in CHARACTERS)) issues.push({ scene, node, problem: `condition on unknown character ${w}` });
          if (!DIM_NAMES.includes(d)) issues.push({ scene, node, problem: `condition on unknown relationship dimension ${d}` });
        }
        if (c.startsWith('eligible:') && NON_ROMANCE.includes(who!)) issues.push({ scene, node, problem: `${who} is not romanceable` });
      } else if (!flagsSet.has(c)) issues.push({ scene, node, problem: `flag "${c}" is read but never set` });
    }
  };

  for (const sc of scenes) {
    const { def } = sc;
    const chapter = chapters.find((c) => c.number === def.chapter);
    if (!CONVERSATIONS[def.startConv]) issues.push({ scene: def.id, problem: `unknown startConv ${def.startConv}` });
    const threadConvs = (def.threads ?? []).map((t) => t.conv);
    if (new Set(threadConvs).size !== threadConvs.length) issues.push({ scene: def.id, problem: 'two concurrent threads share a conversation' });

    for (const nodes of lists(sc)) {
      nodes.forEach((n: Node, i) => {
        const where = { scene: def.id, node: n.id };
        if (ids.has(n.id)) issues.push({ ...where, problem: 'duplicate node id' });
        ids.add(n.id);
        if (!CONVERSATIONS[n.conv]) issues.push({ ...where, problem: `unknown conversation ${n.conv}` });
        const fwd = (t: number) => Number.isInteger(t) && t > i && t < nodes.length; // forward-only = no loops
        if (n.k === 'jump' && !fwd(n.to)) issues.push({ ...where, problem: `bad jump target ${n.to}` });
        if (n.k === 'cond') { if (!fwd(n.elseTo)) issues.push({ ...where, problem: 'bad else target' }); checkCond(def.id, n.id, n.cond); }
        if (n.k === 'choice') {
          if (n.options.length < 2 || n.options.length > 4) issues.push({ ...where, problem: `choice has ${n.options.length} options` });
          // never require guessing: at least two options must always be available
          const always = n.options.filter((o) => !o.requires).length;
          if (always < 2) issues.push({ ...where, problem: `only ${always} unconditional option(s); player could be left with one or none` });
          if (n.options.filter((o) => !o.requires).length > 3) issues.push({ ...where, problem: 'more than 3 unconditional options' });
          if (new Set(n.options.map((o) => o.id)).size !== n.options.length) issues.push({ ...where, problem: 'duplicate option ids' });
          for (const o of n.options) {
            if (!fwd(o.to)) issues.push({ ...where, problem: `option ${o.id} bad target` });
            if (o.requires) checkCond(def.id, n.id, o.requires);
            for (const k of [...Object.keys(o.rel ?? {}), ...Object.keys(o.bond ?? {})]) if (!(k in CHARACTERS)) issues.push({ ...where, problem: `relationship change on unknown ${k}` });
            for (const [who, d] of Object.entries(o.bond ?? {})) if (NON_ROMANCE.includes(who) && (d?.attraction || d?.chemistry)) issues.push({ ...where, problem: `romance change on non-romanceable ${who}` });
          }
        }
        if (n.k === 'msg') {
          if (!(n.from in CHARACTERS) || n.from === 'me') issues.push({ ...where, problem: `invalid speaker ${n.from}` });
          if (n.media && !MEDIA[n.media]) issues.push({ ...where, problem: `missing media asset ${n.media}` });
          if (!n.text && !n.media) issues.push({ ...where, problem: 'empty message' });
          const cv = CONVERSATIONS[n.conv];
          if (cv && !cv.members.includes(n.from)) issues.push({ ...where, problem: `${n.from} is not a member of ${n.conv}` });
        }
        if (n.k === 'call') {
          const cv = CONVERSATIONS[n.conv];
          if (cv && !cv.members.includes(n.from)) issues.push({ ...where, problem: `caller ${n.from} not in ${n.conv}` });
          if (!n.lines.length) issues.push({ ...where, problem: 'empty call' });
        }
        const text = n.k === 'msg' || n.k === 'sys' ? n.text : n.k === 'choice' ? n.options.map((o) => o.text).join(' ')
          : n.k === 'call' ? n.lines.map((l) => l.text).join(' ') : '';
        for (const f of chapter?.forbidden ?? []) {
          const re = f instanceof RegExp ? f : f.re;
          if (!(f instanceof RegExp) && def.index >= f.from) continue;
          if (re.test(text)) issues.push({ ...where, problem: `premature revelation: ${re}` });
        }
      });

      const seen = new Set<number>(); const stack = [0];
      while (stack.length) {
        const i = stack.pop()!;
        if (seen.has(i) || i < 0 || i >= nodes.length) continue;
        seen.add(i);
        const n = nodes[i];
        if (n.k === 'end') continue;
        if (n.k === 'jump') stack.push(n.to);
        else if (n.k === 'cond') stack.push(i + 1, n.elseTo);
        else if (n.k === 'choice') n.options.forEach((o) => stack.push(o.to));
        else stack.push(i + 1);
      }
      nodes.forEach((n, i) => { if (!seen.has(i) && n.k !== 'jump') issues.push({ scene: def.id, node: n.id, problem: 'unreachable node' }); });
      if (nodes[nodes.length - 1].k !== 'end') issues.push({ scene: def.id, problem: 'list does not terminate' });
    }
  }
  return issues;
}
