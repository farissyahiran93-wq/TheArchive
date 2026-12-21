import {expect,test} from '@playwright/test'
import {newGame,type GameSave} from '../../src/game/types'
import {beginScene01} from '../../src/game/scene01'
import {masterScene04Action as act} from '../../src/game/masterScene04'
import {cipherV10} from '../../src/content/cipherV10'
import {readPrimarySave,seedScene} from './scene01-helper'

function oldConversation(v11:boolean){
 const greeting={id:'TA-S04-FIRST',sender:'unknown' as const,text:cipherV10[0].intro[0],at:1000}
 let save:GameSave={...beginScene01({...newGame(),masterOpening:true,chapter1Edition:'ch01-v2-10'},1000),
  deliveredEvents:[greeting.id],traceCampaign:v11?{flow:'v11',completed:0}:undefined,
  masterScene04:{version:1,revision:'v10',opened:true,beat:0,messages:[greeting],status:'conversation',inspected:false,complete:false,preview:false}}
 for(let i=0;i<10;i++){
   const now=2000+i*100000
   save=act(save,{type:'draft',index:i===9&&!v11?1:0},now)
   save=act(save,{type:'send'},now+1)
   for(let k=0;k<30&&save.masterScene04?.pending;k++)save=act(save,{type:'tick'},save.masterScene04.pending.dueAt)
 }
 expect(save.masterScene04?.status).toBe(v11?'accepted':'deferred')
 expect(save.masterScene04?.traceInstalled).toBe(v11)
 return save
}

for(const v11 of [false,true])test((v11?'V11 accepted':'V10 deferred')+' before recovery preserves choices and resumes by conversation',{tag:'@production'},async({page})=>{
 const original=oldConversation(v11)
 await seedScene(page,original,{release:true})
 await page.clock.runFor(40000)
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 await page.getByRole('button',{name:/Open (Cipher|Unknown Sender) conversation/}).click()
 await expect(page.getByRole('button',{name:/Open TRACE|Start Recovery/i})).toHaveCount(0)
 if(!v11){
   // Historical deferral has both unlock receipts but no installation.
   // This branch is pinned to V10 and can continue its own discussion.
   await expect(page.getByText('Deferred',{exact:true})).toBeVisible()
   await page.locator('.scene01-options .opening-choice').first().click()
   await page.getByRole('button',{name:'Send',exact:true}).click()
   await page.clock.runFor(40000)
 }else await expect(page.getByRole('button',{name:"Open Daniel's Notes"})).toBeVisible()
 for(const reload of [false,true]){
   if(reload){
    await page.reload()
    await page.getByRole('button',{name:/CONTINUE GAME/}).click()
    await page.clock.runFor(10000)
   }
   const s=await readPrimarySave(page)
   if(v11)expect(s.v13MigrationHistory?.scene04?.status).toBe('accepted')
   else{
     expect(s.masterScene04?.status).toBe('deferred')
     expect(s.masterScene04?.revision).toBe('v10')
     expect(s.deliveredEvents).toContain('TA-S04-SCENE05-UNLOCKED')
     expect(s.masterScene05?.beat).toBe(1)
     expect(s.masterScene05?.messages.some(m=>m.sender==='player')).toBe(true)
   }
   expect(s.masterScene04?.messages.slice(0,original.masterScene04!.messages.length)).toEqual(original.masterScene04?.messages)
   expect(s.choices).toMatchObject(original.choices)
   expect(s.masterScene04?.traceInstalled??false).toBe(v11)
   // The pinned V10 route projects the Scene 5 mission limit into its
   // legacy counter (masterContinuations.ts). No V11 receipt is earned.
   expect(s.traceCampaign?.completed).toBe(v11?0:2)
   if(!v11)expect(s.deliveredEvents).not.toContain('TA-S04-TRACE-INSTALLED')
   expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
   expect(s.deliveredEvents.filter(id=>id==='TA-V13-CAMPAIGN')).toHaveLength(v11?1:0)
   expect(s.deliveredEvents.filter(id=>id==='TA-V13-S05-NOTES-DELIVERED')).toHaveLength(v11?1:0)
 }
})
