import { expect,test } from '@playwright/test'
import { beginScene01,deliverScene01,scene01Choices,sendScene01Choice } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { tickPrivateV8,v8PrivateNextDue,privateV8Action } from '../../src/game/openingPrivateV8'
import { reloadScene,seedScene } from './scene01-helper'

function settle(save:GameSave) {
  while(true){
    const due=save.prologue?.scene01?.queue[0]?.dueAt??Infinity
    const privateDue=v8PrivateNextDue(save)
    if(!Number.isFinite(Math.min(due,privateDue)))return save
    save=due<=privateDue?deliverScene01(save,due):tickPrivateV8(save,privateDue)
  }
}

test('V8 parallel chats preserve a draft through reload and deliver other unread messages', { tag: '@production' },async({page})=>{
  let now=Date.now()
  let save=settle(beginScene01({...newGame(),masterOpening:true},now))
  for(let i=0;i<21;i++){
    const choice=scene01Choices(save)[0]
    save=settle(sendScene01Choice(save,choice.id,i===0?'Alex':'',true,now+=300000))
  }
  for(let i=0;i<3;i++){
    const act=privateV8Action(save,{type:'draft',contact:'sophie',index:0},now+=300000)
    save=settle(privateV8Action(act,{type:'send',contact:'sophie'},now))
  }
  await seedScene(page,save,{release:true})
  const messages=page.getByRole('button',{name:'Open Messages',exact:true}).first()
  const maya=page.getByRole('button',{name:'Open maya private conversation',exact:true})
  const noah=page.getByRole('button',{name:'Open noah private conversation',exact:true})
  const back=page.getByRole('button',{name:'Back to inbox'})
  const reply=page.getByRole('button',{name:"Don't worry about it. How are you feeling?",exact:true})
  await messages.click()
  await expect(noah.locator('.thread-meta b')).toBeVisible()
  await maya.click()
  await reply.click()
  await expect(reply).toHaveAttribute('aria-pressed','true')
  await back.click()
  await noah.click()
  await expect(page.getByText('HELLO.',{exact:true})).toBeVisible()
  await back.click()
  await expect(noah.locator('.thread-meta b')).toHaveCount(0)
  await reloadScene(page,true)
  await messages.click()
  await maya.click()
  await expect(reply).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('button',{name:'Send',exact:true})).toBeEnabled()
  await page.screenshot({path:test.info().outputPath('maya-draft-after-reload.png'),animations:'disabled'})
})
