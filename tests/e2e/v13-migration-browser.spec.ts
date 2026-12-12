import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { readPrimarySave, seedScene } from './scene01-helper'

function oldRecovery(): GameSave {
 const base=beginScene01({...newGame(),masterOpening:true,chapter1Edition:'ch01-v2-10'},1000)
 return {...base,choices:{...base.choices,'TA-S04-C01':'2'},traceCampaign:{flow:'v11',completed:0},
  deliveredEvents:['TA-S04-FIRST','TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],
  masterScene04:{version:1,revision:'v10',opened:false,beat:10,messages:[{id:'TA-S04-FIRST',sender:'unknown',text:'Previously delivered Cipher line.',at:1200}],status:'accepted',inspected:false,complete:true,preview:false,traceInstalled:true},
  masterScene05:{version:1,campaignV9:true,campaignV10:true,beat:0,messages:[{id:'OLD-S05',sender:'unknown',text:'Previously delivered archive line.',at:1500}],packageStatus:'installed',inspected:false,risksRead:false,opened:true,selected:true,recovered:false,read:[],saved:[],complete:false},
 }
}

test('historical first-recovery save migrates once and retains history after reload',{tag:'@production'},async({page})=>{
 const before=oldRecovery()
 await page.setViewportSize({width:390,height:844})
 await seedScene(page,before,{release:true})
 await page.clock.runFor(30000)
 const once=await readPrimarySave(page)
 expect(once.deliveredEvents.filter(x=>x==='TA-V13-CAMPAIGN')).toHaveLength(1)
 expect(once.masterScene04?.revision).toBe('v13')
 expect(once.masterScene05?.conversationRevision).toBe('v13')
 expect(once.masterScene05?.messages.filter(x=>x.id==='OLD-S05')).toHaveLength(1)
 expect(once.v13MigrationHistory?.scene05?.packageStatus).toBe('installed')
 expect(once.traceCampaign?.completed).toBe(0)
 expect(once.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 expect(once.choices['TA-S04-C01']).toBe('2')
 await expect(page.getByRole('button',{name:'Open TRACE'})).toHaveCount(0)
 await page.reload()
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
 if(await unlock.isVisible())await unlock.click()
 await page.clock.runFor(30000)
 const twice=await readPrimarySave(page)
 expect(twice.deliveredEvents.filter(x=>x==='TA-V13-CAMPAIGN')).toHaveLength(1)
 expect(twice.masterScene05?.messages.filter(x=>x.id==='OLD-S05')).toHaveLength(1)
 expect(twice.evidence['TA-V13-DANIEL-NOTES']).toEqual(once.evidence['TA-V13-DANIEL-NOTES'])
 expect(twice.traceCampaign?.completed).toBe(0)
})
