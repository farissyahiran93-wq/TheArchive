import { expect, it } from 'vitest'
import { masterScene08Action as eight, validateMasterScene08 } from './masterScene08'
import { masterScene09Action as nine, validateMasterScene09 } from './masterScene09'
import { masterScene10Action as ten, validateMasterScene10 } from './masterScene10'
import { newGame, type GameSave } from './types'

it('carries V13 Maya conversations to Sophie without inspecting or simulating recovery',()=>{
 let save:GameSave={...newGame(),masterScene07:{phase:'complete',chat:{stage:'done'}} as GameSave['masterScene07'],deliveredEvents:['TA-V13-CAMPAIGN','TA-S07-SCENE08-UNLOCKED']}
 const drain8=()=>{while(save.masterScene08?.pending?.length){save=eight(save,{type:'tick'},save.masterScene08.pending[0].dueAt);validateMasterScene08(save.masterScene08)}}
 save=eight(save,{type:'start'},1);drain8()
 for(let i=0;i<5;i++){save=eight(save,{type:'draft',index:0});save=eight(save,{type:'send'},i*100000+10000);drain8()}
 expect(save.masterScene08).toMatchObject({complete:true,opened:false})
 save=nine(save,{type:'start'},900000)
 const drain9=()=>{while(save.masterScene09?.pending?.length){save=nine(save,{type:'tick'},save.masterScene09.pending[0].dueAt);validateMasterScene09(save.masterScene09)}}
 drain9()
 for(let i=0;i<5;i++){save=nine(save,{type:'draft',index:0});save=nine(save,{type:'send'},1000000+i*100000);drain9()}
 expect(save.masterScene09?.complete).toBe(true)
 expect(save.deliveredEvents.filter(id=>id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
 expect(save.evidence['TA-S10-PUBLIC-INDEX']).toMatchObject({verified:false})
 save=ten(save,{type:'start'},2000000)
 expect(save.masterScene10).toMatchObject({phase:'ringing',investigationRevision:'narrative-v13',searched:false,matched:false})
 expect(()=>validateMasterScene10(JSON.parse(JSON.stringify(save.masterScene10)))).not.toThrow()
 expect(ten(save,{type:'start'})).toBe(save)
})
