import { expect,it } from 'vitest'
import { newGame,type GameSave } from './types'
import { beginScene01 } from './scene01'
import { masterScene04Action,validateMasterScene04,type MasterScene04Action } from './masterScene04'
import { masterScene05Action,validateMasterScene05,v8RequiredFragments,type MasterScene05Action } from './masterScene05'
import { masterScene06Action,validateMasterScene06,type MasterScene06Action } from './masterScene06'
import { scene04V8 } from '../content/scene04V8'
import { scene05V8 } from '../content/scene05V8'
import { scene06V8 } from '../content/scene06V8'

function fixture() {
 let save=beginScene01({...newGame(),masterOpening:true},100)
 const scene=save.prologue!.scene01!
 save={...save,prologue:{...save.prologue!,scene01:{...scene,
   privateV8:{startedAt:100,articleRead:true,sessions:{}},
   privateScene03:{version:1,startedAt:100,reading:false,complete:true,nextEventReady:true,receipts:[]},
 }}}
 return save
}
function play(index:number,topics:('maya'|'sophie'|'lucas'|'june')[]) {
 let save:GameSave=fixture(), now=100
 const four=(a:MasterScene04Action)=>{save=masterScene04Action(save,a,now);validateMasterScene04(save.masterScene04)}
 const five=(a:MasterScene05Action)=>{save=masterScene05Action(save,a,now);validateMasterScene05(save.masterScene05)}
 const six=(a:MasterScene06Action)=>{save=masterScene06Action(save,a,now);validateMasterScene06(save.masterScene06)}
 const settle=(scene:4|5|6)=>{
  const pending=()=>scene===4?save.masterScene04?.pending:scene===5?save.masterScene05?.pending:save.masterScene06?.pending
  while(pending()){now=pending()!.dueAt;(scene===4?four:scene===5?five:six)({type:'tick'})}
 }
 four({type:'start'});four({type:'open'})
 expect(save.masterScene04?.revision).toBe('v8')
 for(let i=0;i<10;i++){
   four({type:'draft',index});four({type:'send'});settle(4)
   expect(save.masterScene04?.messages.some(m=>m.text===scene04V8[i].replies[index].join(' '))).toBe(true)
 }
 expect(save.deliveredEvents).toContain('TA-S04-INTRO-COMPLETE')
 expect(save.masterScene05).toBeUndefined()
 expect(save.masterScene04?.traceInstalled).toBeUndefined()
 if(index!==0){four({type:'reconsider'});settle(4)}
 four({type:'begin-trace-install'});now+=20000;four({type:'setup-trace'})
 five({type:'start'});settle(5)
 for(let i=0;i<10;i++){
   if(i===2){five({type:'archive-accept'});expect(save.masterScene05?.importStartedAt).toBeUndefined()
     five({type:'archive-inspect'});five({type:'archive-accept'});now+=4000;five({type:'import-tick'});settle(5)}
   if(i===3){five({type:'open-trace'});five({type:'recover'});now+=8000;five({type:'recovery-tick'});five({type:'recovery-acknowledge'});settle(5)}
   if(i===4)for(const id of v8RequiredFragments)five({type:'read',id})
   if(i===9)five({type:'read',id:'TA-PH-ACTIVITY-FIRST'})
   five({type:'draft',index});five({type:'send'});settle(5)
   expect(save.masterScene05?.messages.some(m=>m.text===scene05V8[i].replies[index][0])).toBe(true)
 }
 expect(save.masterScene05?.recoveryAnimation?.percent).toBe(20)
 expect(save.deliveredEvents.filter(id=>id==='TA-S05-V8-ARCHIVE-DELIVERED')).toHaveLength(1)
 six({type:'start'});settle(6)
 const starts={maya:0,sophie:2,lucas:4,june:6}
 function reply(beat:number){six({type:'draft',index});six({type:'send'});settle(6)
   expect(save.masterScene06?.messages.some(m=>m.text===scene06V8[beat].replies[index][0])).toBe(true)}
 for(const topic of topics){six({type:'topic',topic});settle(6);reply(starts[topic]);reply(starts[topic]+1)}
 expect(save.evidence['TA-FN-MISSING-HOUR']).toBeUndefined()
 six({type:'inspect-gap'});settle(6);reply(8);reply(9)
 expect(save.masterScene06?.complete).toBe(true)
 expect(save.evidence['TA-FN-MISSING-HOUR']?.verified).toBe(false)
 expect(save.deliveredEvents.filter(id=>id==='TA-S06-SOPHIE-EXPORT')).toHaveLength(1)
}
function permutations<T>(set:T[]):T[][] {
 return set.length===0?[[]]:set.flatMap((value,index)=>permutations(set.filter((_,i)=>i!==index)).map(rest=>[value,...rest]))
}
it.each(permutations(['maya','sophie','lucas','june'] as const).map((order,index)=>({order,index})))(
 'completes V8 topic order $order',({order,index})=>play(index%3,order))
