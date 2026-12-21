import { expect,it } from 'vitest'
import { newGame, type GameSave } from './types'
import { beginScene01, deliverScene01, draftActIChoice, markScene01Read, scene01Choices,sendScene01Choice } from './scene01'
import { normalizeSave } from './engine'
import { privateV8Action,tickPrivateV8,v8PrivateNextDue,v8PrivateOptions,type V8Contact } from './openingPrivateV8'
import { v8Group,v8Private } from '../content/openingV8Script'

const snapshot=(s:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(s)))
function drain(s:GameSave) {
  for(let i=0;i<1000;i++){
    const group=s.prologue?.scene01?.queue[0]?.dueAt??Infinity
    const privateDue=v8PrivateNextDue(s)
    if(!Number.isFinite(Math.min(group,privateDue)))return s
    s=group<=privateDue?deliverScene01(s,group):tickPrivateV8(s,privateDue)
  }
  throw Error('Narrative queue did not settle')
}
function send(s:GameSave,index:number){
  return drain(sendScene01Choice(s,scene01Choices(s)[index].id,s.prologue?.scene01?.nameDisclosed?'':'Alex',true,100_000+10_000*Object.keys(s.choices).length))
}
function groupStart(branch:number){
  let save=drain(beginScene01({...newGame(),masterOpening:true},1000))
  save=send(send(save,0),2)
  for(let i=0;i<9;i++)save=send(save,branch)
  return save
}
function pm(s:GameSave,contact:V8Contact,index:number){
  const sent=s.prologue!.scene01!.privateV8!.sessions[contact]!.sent.length
  s=snapshot(privateV8Action(s,{type:'draft',contact,index},500000))
  expect(s.prologue!.scene01!.privateV8!.sessions[contact]!.sent).toHaveLength(sent)
  const result=drain(privateV8Action(s,{type:'send',contact},500000))
  expect(result.prologue!.scene01!.privateV8!.sessions[contact]!.sent).toHaveLength(sent+1)
  return result
}
it.each([0,1,2])('plays all ten group decisions and ten private decisions on branch %i',branch=>{
 let s=groupStart(branch)
 expect(s.player?.pronouns).toBe('they/them')
 const lines=s.prologue!.scene01!.messages.map(l=>l.text)
 expect(lines.slice(-6)).toEqual([
   'Anyway...', 'Would you mind if I added you to our group chat?',
   "I think it'd be easier if you met everyone yourself.",
   ["Sure. I'd like to meet them.","As long as they're okay with it.","I wasn't expecting to make new friends today."][branch],
   ['Great! Give me a second.',"We'll figure it out. Come on.",'Haha. Neither was I, actually.'][branch],
   'Okay, adding you now.',
 ])
 expect(lines.join(' ')).not.toMatch(/barely been sleeping|trust strangers|before I add you/i)
 expect(s.prologue!.scene01!.messages.some(l=>l.text.startsWith('Especially someone whose number'))).toBe(false)
 expect(s.prologue!.scene01!.groupMessages.filter(m=>m.sender==='system')).toHaveLength(1)
 expect(Object.values(s.prologue!.scene01!.groupMembers!).filter(Boolean)).toHaveLength(7)
 for(let i=0;i<10;i++){
   const choices=scene01Choices(s)
   expect(choices).toHaveLength(3)
   s=snapshot(draftActIChoice(s,choices[branch].id))
   s=send(s,branch)
   for(const line of v8Group[i].options[branch].reply)
     expect(s.prologue!.scene01!.groupMessages.some(m=>m.text===line.text&&m.sender===line.actor)).toBe(true)
 }
 expect(s.prologue!.scene01!.groupMessages.filter(m=>m.photo?.includes('same-old-chaos'))).toHaveLength(1)
 expect(s.prologue!.scene01!.groupMessages.filter(m=>m.text==='Lucas Grey left the group.')).toHaveLength(1)
 expect(Object.values(s.prologue!.scene01!.groupMembers!).filter(Boolean)).toHaveLength(6)
 expect(s.prologue!.scene01!.messages.filter(m=>m.text==='Can we talk for a bit?')).toHaveLength(1)
 const lucasIntro=s.prologue!.scene01!.privateV8!.sessions.lucas!.messages
 expect(lucasIntro.map(line=>line.text)).toEqual(['Hey.', 'Got a minute?'])
 expect(s.notifications.filter(n=>!n.read&&lucasIntro.some(line=>line.id===n.id))).toHaveLength(2)
 expect(s.notifications.some(n=>!n.read&&n.id.includes('TA-S03-V8-sophie'))).toBe(true)
 s=markScene01Read(s,'sophie')
 expect(s.notifications.some(n=>!n.read&&n.id.includes('TA-S03-V8-sophie'))).toBe(false)
 for(let i=0;i<3;i++)s=pm(s,'sophie',branch)
 const order:V8Contact[][]=[['maya','eli','noah'],['noah','maya','eli'],['eli','noah','maya']]
 for(const who of order[branch]){
   expect(v8PrivateOptions(s,who)).toHaveLength(3)
   const beat=s.prologue!.scene01!.privateV8!.sessions[who]!.beat
   for(let i=0;i<2;i++){
     s=pm(s,who,branch)
     for(const line of v8Private[beat+i].options[branch].reply)
       expect(s.prologue!.scene01!.privateV8!.sessions[who]!.messages.some(m=>m.text===line.text)).toBe(true)
   }
 }
 expect(s.prologue?.scene01?.privateV8?.articleRead).toBe(false)
 expect(s.masterScene04).toBeUndefined()
 expect(v8PrivateOptions(s,'sophie')).toHaveLength(3)
 expect(s.prologue?.scene01?.privateV8?.sessions.maya?.messages.filter(m=>m.photo)).toHaveLength(1)
 s=pm(s,'sophie',branch)
 expect(s.prologue?.scene01?.privateScene03?.complete).toBe(true)
 expect(s.prologue?.scene01?.messages.filter(m=>m.text==='Goodnight, Alex.')).toHaveLength(1)
 expect(s.masterScene04?.revision).toBe('v8')
 expect(s.deliveredEvents.filter(id=>id==='TA-S04-FIRST')).toHaveLength(1)
 expect(s.prologue!.scene01!.privateV8!.sessions.lucas!.messages).toEqual(lucasIntro)
 expect(drain(snapshot(s)).deliveredEvents).toEqual(s.deliveredEvents)
},15_000)
