import { v7Nodes } from './masterSceneV7'
import { v8Group, type V8Line } from './openingV8Script'
import type { Scene01Node } from './scene01'

export const v8Nodes: Record<string, Scene01Node> = { ...v7Nodes }

function chain(id: string, lines: readonly V8Line[], next: string, channel: 'sophie' | 'group') {
  return lines.reduceRight((target, line, i) => {
    const key = id + '-' + (i + 1)
    v8Nodes[key] = { id: key, kind: 'npc', channel, sender: line.actor, text: line.text, photo: line.photo, next: target }
    return key
  }, next)
}

const sophie = (lines: string[]): V8Line[] => lines.map(text=>({ actor:'sophie', text }))
const ending = chain('TA-S01-V8-TAIL',sophie([
  'I just want us to figure out what happened to Daniel.',
  'Maybe talking to everyone will help.',
  "I'll add you now.",
]),'TA-S01-V7-JOIN','sophie')
v8Nodes['TA-S01-V7-C09'] = {
  id: 'TA-S01-V7-C09', kind: 'choice', channel: 'sophie', number: '09',
  choices: [
    ["It's okay. I understand what you're all going through.", ['Thank you.', "That's really kind of you."]],
    ['Are you sure adding me is a good idea?', ["Honestly, I don't know.", "But I think it's worth trying."]],
    ["Sounds like I'm walking into quite a situation.", ['Yeah...', "We're usually a lot more welcoming than this, I promise."]],
  ].map(([text, reply], i)=>({ id:'abc'[i], text:text as string, next:chain('TA-S01-V8-C09-'+i,sophie(reply as string[]),ending,'sophie') })),
}
const title = v7Nodes['TA-S01-V7-TITLE']
if(title.kind==='choice')v8Nodes[title.id]={...title,choices:[...title.choices,{id:'c',text:'Just use my name.',next:'TA-S01-V7-TITLE-AFTER-1'}]}
const titlePrompt=v7Nodes['TA-S01-V7-NAME-AFTER-3']
if(titlePrompt.kind==='npc')v8Nodes[titlePrompt.id]={...titlePrompt,text:"Mr., Ms., or would you rather I just use your name?"}

const warning = sophie([
  "Before I add you, there's something you should know.",
  "Things haven't exactly been normal between us lately.",
  "Maya, Daniel's fiancée, hasn't been sleeping much.",
  "And one of Daniel's closest friends has been having a really hard time trusting anyone new.",
  "He's not usually like that.",
  "I think everything that's happened is just getting to him.",
  "Everyone's worried, but they're dealing with it in different ways.",
  "I've told them I was going to contact you.",
  "I haven't told everyone you're joining the group, though.",
  "So... please don't take it personally if things get a little awkward.",
])
chain('TA-S01-V7-WARNING', warning,'TA-S01-V7-C09','sophie')

const groupEnd = 'TA-S02-V8-COMPLETE'
v8Nodes[groupEnd] = { id: groupEnd, kind:'event', event:'group-complete' }
export const v8GroupStart = v8Group.reduceRight((next, beat, i) => {
  const id = 'TA-S02-V8-C' + String(i+1).padStart(2,'0')
  let target = next
  if (i === 4 || i === 8) {
    const pause = id+'-PAUSE'
    v8Nodes[pause] = { id:pause, kind:'wait', duration:i===4?2400:1800, typing:false, next }
    target = pause
  }
  if (i === 8) {
    const leave = id+'-LEAVE'
    v8Nodes[leave] = { id:leave, kind:'event', event:'leave', text:'Lucas Grey left the group.', next:target }
    target = leave
  }
  const tail = chain(id+'-AFTER',beat.after,target,'group')
  v8Nodes[id] = { id, kind:'choice', channel:'group', number:String(i+1).padStart(2,'0'),
    choices:beat.options.map((option,j)=>({id:'abc'[j],text:option.text,next:chain(id+'-'+j,option.reply,tail,'group')})) }
  return chain(i===0?'TA-S02-V8-OPEN':id+'-BEFORE',beat.before,id,'group')
},groupEnd)
export const v8Joined = chain('TA-S01-V8-JOINED',sophie(['See you in there.']),v8GroupStart,'sophie')
