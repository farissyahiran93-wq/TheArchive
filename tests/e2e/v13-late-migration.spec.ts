import { expect,test } from '@playwright/test'
import { afterSeven } from './maya-conversation-helper'
import { readPrimarySave, seedScene } from './scene01-helper'
import { masterScene08Action as eight } from '../../src/game/masterScene08'
import { masterScene09Action as nine } from '../../src/game/masterScene09'
import type { GameSave } from '../../src/game/types'

function legacyNine():GameSave {
 let s=afterSeven()
 s={...s,masterScene04:{...s.masterScene04!,revision:'v10',traceInstalled:true},traceCampaign:{flow:'v11',completed:2},deliveredEvents:[...new Set([...s.deliveredEvents,'TA-S06-COMPLETE','TA-S06-SOPHIE-EXPORT'])]}
 s=eight(s,{type:'start'},1000000)
 const drain8=()=>{while(s.masterScene08?.pending?.length)s=eight(s,{type:'tick'},s.masterScene08.pending[0].dueAt)}
 drain8()
 for(let i=0;i<5;i++){if(i===3){s=eight(s,{type:'open'},1100000);drain8()}s=eight(s,{type:'draft',index:0});s=eight(s,{type:'send'},1200000+i*100000);drain8()}
 s=nine(s,{type:'start'},1900000)
 const drain9=()=>{while(s.masterScene09?.pending?.length)s=nine(s,{type:'tick'},s.masterScene09.pending[0].dueAt)}
 drain9()
 for(let i=0;i<5;i++){s=nine(s,{type:'draft',index:0});s=nine(s,{type:'send'},2000000+i*100000);drain9()}
 return s
}

test('migrates a completed legacy Scene 09 through Maya’s new listing to Sophie', {tag:'@production'},async({page})=>{
 test.setTimeout(120000)
 const old=legacyNine()
 await seedScene(page,old,{release:true})
 await page.clock.runFor(30000)
 let migrated=await readPrimarySave(page)
 expect(migrated.deliveredEvents).toContain('TA-V13-CAMPAIGN')
 expect(migrated.deliveredEvents).toContain('TA-V13-S09-PUBLIC-INDEX')
 expect(migrated.masterScene10?.phase).toBe('ringing')
 expect(migrated.masterScene09?.messages.filter(line=>line.id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
 expect(migrated.traceCampaign).toEqual(old.traceCampaign)
 await expect(page.getByLabel('Incoming call from Sophie')).toBeVisible()
 await page.reload()
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=page.getByRole('button',{name:'Unlock phone',exact:true});if(await unlock.isVisible())await unlock.click()
 await page.clock.runFor(10000)
 migrated=await readPrimarySave(page)
 expect(migrated.masterScene10?.phase).toBe('ringing')
 expect(migrated.masterScene09?.messages.filter(line=>line.id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
})
