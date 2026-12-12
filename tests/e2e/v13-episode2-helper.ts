import { expect,type Page } from '@playwright/test'
import { readPrimarySave } from './scene01-helper'
export async function playV13Episode2(page:Page){
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const reveal=async(locator:ReturnType<typeof button>)=>{for(let i=0;i<40;i++){if(await locator.isVisible()&&await locator.isEnabled())return;await page.clock.fastForward(15000)}await expect(locator).toBeVisible()}
 const dismiss=async()=>{for(let i=0;i<10&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const chat=async(name:string)=>{if(await button('Go home').isVisible())await button('Go home').click();await dismiss();await button('Open Messages').first().click();const row=button(name);await reveal(row);await dismiss();await row.click()}
 const reply=async(count:number)=>{for(let i=0;i<count;i++){const choice=page.locator('.opening-v4-composer .scene01-options .opening-choice').first();await reveal(choice);await choice.click();await button('Send').click();await page.clock.fastForward(15000)}}
 await chat('Open Sophie conversation');await reply(10)
 await chat('Open Same Old Chaos group conversation');await reply(10)
 await chat('Open Lucas private photo conversation');await reply(10)
 await chat('Open Cipher conversation');await reply(2)
 for(const [name,count] of [['Open noah private conversation',3],['Open Maya Scene 8 conversation',4],['Open ana private conversation',3],['Open eli private conversation',10]] as const){await chat(name);await reply(count)}
 await chat('Open Maya Scene 8 conversation');await reply(1);await reveal(button('Send introduction request'));await button('Send introduction request').click()
 await chat('Open nora private conversation');await reply(9)
 await chat('Open Cipher conversation');await reply(10)
 await chat('Open Same Old Chaos group conversation');await reply(5)
 await chat('Open Cipher conversation');await reply(5)
 const ending=page.getByRole('dialog',{name:'Episode 2 complete'})
 for(let i=0;i<40&&!await ending.isVisible();i++)await page.clock.fastForward(15000)
 await expect(ending).toBeVisible();await expect(ending).toContainText('Episode 02 Complete')
 await ending.getByRole('button',{name:'Return to conversation'}).click()
 const saved=await readPrimarySave(page);expect(saved.deliveredEvents).toContain('TA-CH02-COMPLETE');expect(saved.traceCampaign?.completed).toBe(0)
 await page.reload();await page.getByRole('button',{name:/^CONTINUE GAME/}).click();const unlock=button('Unlock phone');if(await unlock.isVisible())await unlock.click()
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH02-COMPLETE')
}


