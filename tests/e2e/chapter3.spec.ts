import { expect,test } from '@playwright/test'
import { chapter3Screenplay } from '../../src/content/chapter3Screenplay'
import { chapter3Names } from '../../src/game/chapter3'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { readPrimarySave,reloadScene,seedScene } from './scene01-helper'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test('Chapter 3 plays from the Chapter 2 ending through all 100 decisions',async({page},info)=>{
 test.setTimeout(240000)
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,traceCampaign:{completed:8},player:{name:'Alex',pronouns:'they/them'},
  deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE','TA-S20-COMPLETE'],
  masterScene04:{version:1,revision:'v8',traceInstalled:true,opened:false,beat:10,messages:[],status:'accepted',inspected:false,complete:true,preview:false},
  masterScene05:{version:1,campaignV9:true,beat:10,messages:[],packageStatus:'installed',inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true},
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{}},
 }
 await seedScene(page,save,{release:true})
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<typeof button>)=>{
  for(let i=0;i<30&&!await target.isVisible();i++)await page.clock.fastForward(14000)
  await expect(target).toBeVisible()
 }
 await button('Open TRACE').click()
 await expect(page.getByText('Recovery: 40%')).toBeVisible()
 await button('Continue to Chapter 3').click()
 await button('Open Messages').first().click()
 let contact=''
 for(const [scene,turns] of chapter3Screenplay){
  for(const [index,[thread,,,]] of turns.entries()){
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    const row=button('Open '+chapter3Names[thread]+' conversation')
    await reveal(row);await dismiss();await row.click()
    contact=thread
   }
   const choices=page.getByRole('region',{name:chapter3Names[thread]+' conversation'}).locator('.scene01-options button')
   await reveal(choices.first())
   await expect(choices).toHaveCount(3)
   await dismiss()
   const choice=choices.nth(index%3),label=await choice.textContent()
   await choice.click()
   if(scene===21&&index===1){
    await readPrimarySave(page)
    await reloadScene(page,true)
    await button('Open Messages').first().click()
    await dismiss();await button('Open Sophie Mercer conversation').click()
    await expect(button(label!)).toHaveAttribute('aria-pressed','true')
   }
   await button('Send').click()
   if(scene===23&&index===1||scene===28&&index===1){
    await dismiss();await button('Go home').click();await button('Open TRACE').click()
    await expect(page.getByText('Recovery: '+(scene===23?'50%':'60%'))).toBeVisible()
    const traceBack=button('BACK TO TRACE')
    if(await traceBack.isVisible())await traceBack.click()
    await button('Open Documents module').click()
    await expect(page.getByText(scene===23?'Access locked':'Earlier Revision',{exact:true})).toBeVisible()
    if(scene===28){
     await page.getByText('Earlier Revision',{exact:true}).click()
     await expect(page.getByText(/earliest available version/)).toBeVisible()
    }
    await page.screenshot({path:info.outputPath('trace-'+scene+'.png')})
    await button('Go home').click();await button('Open Messages').first().click();contact=''
   }
  }
 }
 const ending=page.getByRole('dialog',{name:'Chapter 3 complete'})
 await reveal(ending)
 await page.screenshot({path:info.outputPath('chapter3-ending.png')})
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH04-ELIGIBLE')
 await reloadScene(page,true)
 await button('Chapter 3 complete · View ending').click()
 await expect(ending).toContainText('The Silent Witness')
})
