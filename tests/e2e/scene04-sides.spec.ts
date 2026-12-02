import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { reloadScene,seedScene } from './scene01-helper'

test('Scene 4 side chats restore a Lucas draft while Ana sends her waterfront photo', { tag: '@production' },async({page})=>{
 const now=Date.now()
 const base=beginScene01({...newGame(),masterOpening:true},now)
 const scene=base.prologue!.scene01!
 const save:GameSave={...base,
  masterScene04:{version:1,revision:'v8',opened:false,beat:0,messages:[{id:'TA-S04-FIRST',sender:'unknown',text:"You've been asking questions about Daniel Mercer.",at:now}],status:'conversation',inspected:false,complete:false,preview:false},
  prologue:{...base.prologue!,scene01:{...scene,queue:[],introduced:true,complete:true,invitation:'joined',groupComplete:true,lucasLeftGroup:true,
    groupMembers:{sophie:true,maya:true,lucas:false,daniel:true,ana:true,noah:true,eli:true},
    privateV8:{startedAt:now,articleRead:true,sessions:{sophie:{beat:9,nextBeat:10,completed:true,sent:[],queue:[],messages:[]}}},
    privateScene03:{version:1,startedAt:now,reading:false,complete:true,nextEventReady:true,receipts:[]},
  }}}
 await seedScene(page,save,{release:true})
 const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
 const back=button('Back to inbox')
 const dismiss=async()=>{for(let i=0;i<8&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const advance=async()=>{for(let i=0;i<16;i++)await page.clock.fastForward(4500);await dismiss()}
 const openMessages=async()=>{await dismiss();await button('Open Messages').first().click()}
 const lucas=button('Open Lucas private photo conversation')
 const ana=button('Open ana private conversation')
 const lucasDraft=button('Sure. Everything okay?')
 await advance();await openMessages()
 await expect(ana.locator('.thread-meta b')).toBeVisible()
 await lucas.click();await lucasDraft.click();await back.click()
 await reloadScene(page,true);await openMessages();await lucas.click()
 await expect(lucasDraft).toHaveAttribute('aria-pressed','true')
 await button('Send').click()
 await expect(page.getByRole('status',{name:'Lucas is typing'})).toBeVisible()
 await back.click();await ana.click()
 await button('You seemed like the sensible one.').click();await button('Send').click();await advance()
 await button("I don't mind talking to you.").click();await button('Send').click();await advance()
 const photo=button("Open Ana's photo: Ana at the Greyhaven waterfront at dusk")
 await expect.poll(()=>photo.locator('img').evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBeGreaterThan(0)
 await photo.click()
 await expect(page.getByRole('dialog',{name:'Photo viewer'})).toBeVisible()
 await button('Close photo').click();await back.click();await lucas.click()
 await expect(button('I appreciate the apology.')).toBeVisible()
 await back.click();await button('Open Unknown conversation').click()
 await expect(button('Who is this?')).toBeVisible()
})
