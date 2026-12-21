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
  'Okay, adding you now.',
]),'TA-S01-V7-JOIN','sophie')
v8Nodes['TA-S01-V7-C09'] = {
  id: 'TA-S01-V7-C09', kind: 'choice', channel: 'sophie', number: '09',
  choices: [
    ["Sure. I'd like to meet them.", ['Great! Give me a second.']],
    ["As long as they're okay with it.", ["We'll figure it out. Come on."]],
    ["I wasn't expecting to make new friends today.", ['Haha. Neither was I, actually.']],
  ].map(([text, reply], i)=>({ id:'abc'[i], text:text as string, next:chain('TA-S01-V8-C09-'+i,sophie(reply as string[]),ending,'sophie') })),
}
const title = v7Nodes['TA-S01-V7-TITLE']
if(title.kind==='choice')v8Nodes[title.id]={...title,choices:[...title.choices,{id:'c',text:'Just use my name.',next:'TA-S01-V7-TITLE-AFTER-1'}]}
const titlePrompt=v7Nodes['TA-S01-V7-NAME-AFTER-3']
if(titlePrompt.kind==='npc')v8Nodes[titlePrompt.id]={...titlePrompt,text:"Mr., Ms., or would you rather I just use your name?"}

// Keep the existing choice IDs and leave the historical V7 graph intact.
chain('TA-S01-V7-AFTER-05',sophie([
  'Daniel and I share a folder for family photos and paperwork.',
  'I found a copy of his contacts in there.',
  'Your number was in it. One thing about it stood out.',
]),'TA-S01-V7-C06','sophie')
chain('TA-S01-V7-AFTER-06',sophie([
  'There was no name beside yours.',
  "There was a little star, though. I don't know who put it there.",
]),'TA-S01-V7-C07','sophie')
const unnamed=v8Nodes['TA-S01-V7-AFTER-06-1']
if(unnamed.kind==='npc') unnamed.next='TA-S01-V7-AFTER-06-2-PAUSE'
chain('TA-S01-V7-C06-0',sophie(['Most entries had names.']),'TA-S01-V7-AFTER-06-1','sophie')
chain('TA-S01-V7-C06-2',sophie(['Hardly anything.']),'TA-S01-V7-AFTER-06-1','sophie')
v8Nodes['TA-S01-V7-C07']={
  id:'TA-S01-V7-C07',kind:'choice',channel:'sophie',number:'07',
  choices:[
    ["What were you hoping I'd say?",'That you saw him yesterday. Even for a minute.'],
    ["I'm sorry I can't tell you where he is.", "You answered. That's more than I expected."],
    ["Have you been doing this on your own?", "Tonight, yeah. I told everyone I was going to bed."],
  ].map(([text,line],i)=>({id:'abc'[i],text,next:chain('TA-S01-V7-C07-'+i,sophie([line]),'TA-S01-V7-AFTER-07-1','sophie')})),
}
chain('TA-S01-V7-AFTER-07',sophie(["I just really want my brother back."]),'TA-S01-V7-C08','sophie')
chain('TA-S01-V7-C08-1',sophie(['A few of his friends. We’ve been looking for him together.']),'TA-S01-V7-AFTER-08-1','sophie')
chain('TA-S01-V7-AFTER-08',sophie([
  "There's a chat we've had for years. Same Old Chaos.",
  "Daniel's still in it.",
]),'TA-S01-V7-WARNING-1','sophie')
chain('TA-S01-V7-WARNING',sophie([
  'Anyway...', 'Would you mind if I added you to our group chat?',
  "I think it'd be easier if you met everyone yourself.",
]),'TA-S01-V7-C09','sophie')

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
export const v8Joined = v8GroupStart
// Former pending nodes remain resolvable on reload.
chain('TA-S01-V8-JOINED',sophie(['See you in there.']),v8GroupStart,'sophie')
for(const id of ['TA-S01-V8-TAIL-2','TA-S01-V8-TAIL-3',...['0','1','2'].map(i=>'TA-S01-V8-C09-'+i+'-2')]){
  v8Nodes[id]={id,kind:'npc',channel:'sophie',sender:'sophie',text:'Okay, adding you now.',next:'TA-S01-V7-JOIN'}
}
// Resume a shortened exchange at its next surviving beat without replaying sent messages.
function resumeAfterCut(prefix:string, first:number, last:number, next:string) {
  for(let i=first;i<=last;i++){
    const id=prefix+'-'+i
    v8Nodes[id]={id,kind:'wait',duration:1,typing:false,next}
  }
}
resumeAfterCut('TA-S01-V7-WARNING',4,10,'TA-S01-V7-C09')
resumeAfterCut('TA-S02-V8-C02-BEFORE',4,9,'TA-S02-V8-C02')
resumeAfterCut('TA-S02-V8-C02-0',2,3,'TA-S02-V8-C02-AFTER-1')
resumeAfterCut('TA-S02-V8-C02-1',2,3,'TA-S02-V8-C02-AFTER-1')
resumeAfterCut('TA-S02-V8-C02-2',2,4,'TA-S02-V8-C02-AFTER-1')
resumeAfterCut('TA-S02-V8-C02-AFTER',4,8,'TA-S02-V8-C03-BEFORE-1')
