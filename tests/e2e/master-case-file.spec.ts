import { expect, test } from '@playwright/test'
import { legacyScene06Dialogue, legacyScene06Fixture } from './legacy-scene06-playthrough'
import { openInvestigationBoard, openTraceHome, seedScene } from './scene01-helper'

test('Investigation Board preserves recovered sources, private connections and positions into Scene 6',async({page})=>{
 const { discuss, finish, submit }=legacyScene06Dialogue(page)
 await seedScene(page,legacyScene06Fixture());await page.getByRole('button',{name:'Open TRACE'}).click()
 await expect(page.getByText('Recovery: 20%',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Open Messages module'}).click()
 for(const name of ['Maya Chen','Sophie Mercer']){
  await page.getByRole('button',{name:new RegExp(name)}).click();await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();await page.getByRole('button',{name:'BACK TO TRACE'}).click()
 }
 await page.getByRole('button',{name:'Go home'}).click();await openInvestigationBoard(page)
 const maya=page.getByRole('button',{name:"Select evidence: Maya Chen's messages"}),sophie=page.getByRole('button',{name:"Select evidence: Sophie Mercer's messages"})
 await expect(maya).toHaveCount(1);await expect(sophie).toHaveCount(1)
 await page.getByRole('combobox',{name:'Evidence index'}).selectOption({label:"Maya Chen's messages"});const before=await maya.getAttribute('style')
 await page.getByRole('button',{name:'Move evidence right'}).click();const moved=await maya.getAttribute('style');expect(moved).not.toBe(before)
 await page.getByRole('button',{name:'Start a connection'}).click();await page.getByRole('combobox',{name:'Evidence index'}).selectOption({label:"Sophie Mercer's messages"});await page.getByRole('button',{name:"Connect to Sophie Mercer's messages"}).click()
 const connection=page.getByRole('button',{name:/Remove connection between/});await expect(connection).toBeVisible()
 await page.getByText('Edit tentative connection',{exact:true}).click();await page.getByLabel('Relationship label').fill('Two separate recovered conversations');await page.getByLabel('Player assessment').selectOption('tentative');await page.getByRole('button',{name:'Save connection'}).click()
 await expect(page.getByText('Two separate recovered conversations · tentative')).toBeVisible()
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'));await page.reload();await page.getByRole('button',{name:'Unlock phone'}).click();await openInvestigationBoard(page)
 await expect(maya).toHaveAttribute('style',moved!);await expect(connection).toBeVisible();await expect(page.getByText('Two separate recovered conversations · tentative')).toBeVisible()
 await page.getByRole('button',{name:'Go home',exact:true}).click();await page.getByRole('button',{name:'Open Messages',exact:true}).first().click();await page.getByRole('button',{name:'Open Unknown conversation'}).click()
 await discuss(['maya','sophie','lucas','june'])
 await page.getByRole('button',{name:'Go home'}).click();await openTraceHome(page);await page.getByRole('button',{name:'Open Activity Logs module'}).click();await page.getByRole('button',{name:'DISCUSS WITH UNKNOWN'}).click()
 await submit();await finish()
 await page.getByRole('button',{name:'Go home'}).click();await openInvestigationBoard(page)
 await expect(page.getByRole('button',{name:'Select evidence: The Missing Hour'})).toHaveCount(1);await expect(maya).toHaveAttribute('style',moved!);await expect(connection).toBeVisible();await expect(page.getByText('Two separate recovered conversations · tentative')).toBeVisible()
})
