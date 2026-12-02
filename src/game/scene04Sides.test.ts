import { expect,it } from 'vitest'
import { beginScene01 } from './scene01'
import { newGame,type GameSave } from './types'
import { normalizeSave } from './engine'
import { privateV8Action,tickPrivateV8,v8PrivateNextDue,v8PrivateOptions } from './openingPrivateV8'
import { lucasPhotoAction } from './lucasPhoto'
import { scene04SideBeats } from '../content/scene04SideBeats'
import { phoneNotices } from './phonePresentation'

function fixture():GameSave {
 const save=beginScene01({...newGame(),masterOpening:true},100)
 const opening=save.prologue!.scene01!
 return {...save,masterScene04:{version:1,revision:'v8',opened:false,beat:0,messages:[{id:'TA-S04-FIRST',sender:'unknown',text:"You've been asking questions about Daniel Mercer.",at:100}],status:'conversation',inspected:false,complete:false,preview:false},
  prologue:{...save.prologue!,scene01:{...opening,queue:[],groupComplete:true,lucasLeftGroup:true,
    groupMembers:{sophie:true,maya:true,lucas:false},
    privateV8:{startedAt:100,articleRead:true,sessions:{sophie:{beat:9,nextBeat:10,completed:true,sent:[],queue:[],messages:[]}}}
  }}}
}
function drain(save:GameSave){
 for(let i=0;i<100;i++){
  const due=v8PrivateNextDue(save)
  if(!Number.isFinite(due))return save
  save=tickPrivateV8(save,due)
 }
 throw Error('Side conversations did not settle')
}
it.each([0,1,2])('keeps both optional threads independent on branch %s',index=>{
 let save=drain(fixture())
 const original=save.masterScene04
 const order=index===1?['ana','lucas'] as const:['lucas','ana'] as const
 expect(phoneNotices(save).filter(n=>n.thread==='lucas'||n.thread==='ana').length).toBeGreaterThan(1)
 for(const contact of order){
  for(let i=0;i<2;i++){
   const authored=scene04SideBeats[(contact==='lucas'?0:2)+i]
   expect(v8PrivateOptions(save,contact)).toHaveLength(3)
   save=privateV8Action(save,{type:'draft',contact,index},40000)
   save=normalizeSave(JSON.parse(JSON.stringify(save)))
   expect(save.prologue!.scene01!.privateV8!.sessions[contact]?.draft).toBe(index)
   save=drain(privateV8Action(save,{type:'send',contact},40000))
   const session=save.prologue!.scene01!.privateV8!.sessions[contact]!
   expect(session.messages.some(m=>m.sender==='player'&&m.text===authored.options[index].text)).toBe(true)
   for(const reply of authored.options[index].reply)
    expect(session.messages.some(m=>m.sender===contact&&m.text===reply.text)).toBe(true)
  }
 }
 expect(save.masterScene04).toEqual(original)
 expect(save.prologue!.scene01!.groupMembers?.lucas).toBe(false)
 expect(save.prologue!.scene01!.privateV8!.sessions.ana!.messages.filter(m=>m.photo)).toHaveLength(1)
 const next=lucasPhotoAction(save,{type:'start'},50000)
 expect(next.lucasPhoto?.beat).toBe(2)
 expect(next.lucasPhoto?.pending).toBeUndefined()
 expect(drain(save)).toBe(save)
})
it('keeps an already-started Lucas conversation and skips its equivalent apology',()=>{
 const initial=fixture()
 const old=lucasPhotoAction(initial,{type:'start'},100)
 const save=drain(old)
 expect(save.lucasPhoto).toBe(old.lucasPhoto)
 expect(save.prologue!.scene01!.privateV8!.sessions.lucas).toBeUndefined()
 expect(save.prologue!.scene01!.privateV8!.sessions.ana).toBeDefined()
})
