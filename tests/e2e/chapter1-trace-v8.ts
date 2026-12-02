import { expect,test,type Page } from '@playwright/test'

export async function playTraceV8(page:Page){
 const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
 const unknown=page.getByRole('region',{name:'Unknown conversation'})
 const options=unknown.locator('.scene01-options .opening-choice')
 const dismiss=async()=>{for(let i=0;i<7&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const waitOptions=async()=>{
  for(let i=0;i<24&&await options.count()===0;i++)await page.clock.fastForward(5000)
  await expect(options).toHaveCount(3)
 }
 const waitText=async(target:ReturnType<Page['locator']>)=>{
  for(let i=0;i<24&&!await target.isVisible();i++)await page.clock.fastForward(5000)
  await expect(target).toBeVisible()
 }
 const reply=async(i=0)=>{await waitOptions();await dismiss();await options.nth(i).click();await button('Send').click()}
 const home=async()=>{await dismiss();await button('Go home').click()}
 const openUnknown=async()=>{await button('Open Messages').first().click();await dismiss();await button('Open Unknown conversation').click()}
 const trace=async()=>{await home();await button('Open TRACE').click();const back=button('BACK TO TRACE');if(await back.isVisible())await back.click()}

 for(let i=0;i<10;i++)await reply(i===9?1:i%3)
 await waitText(button(/I've thought about it/))
 await expect(button('INSTALL TRACE')).toHaveCount(0)
 await dismiss();await button('Back to inbox').click();await button('Open Sophie conversation').click()
 await expect(page.getByText('Goodnight, Alex.',{exact:true})).toBeVisible()
 await dismiss();await button('Back to inbox').click();await button('Open Unknown conversation').click()
 await button(/I've thought about it/).click()
 await waitText(button('INSTALL TRACE'));await button('INSTALL TRACE').click()
 await page.clock.fastForward(14000);await button('CONTINUE').click()
 await reply();await reply()
 const transfer=button('TRANSFER TO TRACE')
 await waitText(transfer);await dismiss()
 await expect(transfer).toBeDisabled()
 await page.getByText('VIEW FILE DETAILS',{exact:true}).click()
 for(let i=0;i<12&&!await transfer.isEnabled();i++)await page.clock.fastForward(5000)
 await expect(transfer).toBeEnabled();await dismiss();await transfer.click()
 await reply()
 await trace();await waitText(button('START RECOVERY'));await button('START RECOVERY').click()
 await page.clock.runFor(12000)
 await expect(page.getByRole('progressbar',{name:'Archive recovery',exact:true})).toHaveAttribute('aria-valuenow','20')
 await button('OPEN RECOVERED DATA').click()
 await home();await openUnknown();await reply()
 await trace();await button('Open Messages module').click()
 for(const name of [/Family Thread/,/June Thread/]){
  await button(name).click();await button('BACK TO TRACE').click()
 }
 await button('BACK TO TRACE').click()
 await button('Open Notes module').click()
 for(const name of [/Dinner Reminder/,/Greyhaven Records/]){
  await button(name).click();await button('BACK TO TRACE').click()
 }
 await button('BACK TO TRACE').click();await button('Open Activity Logs module').click()
 await expect(page.getByRole('heading',{name:"Daniel's Last Activity"})).toBeVisible()
 await home();await openUnknown()
 for(let i=0;i<6;i++)await reply()
 const topic=page.getByLabel('Choose a discussion')
 for(const id of ['june','maya','lucas','sophie']){
  await waitText(topic);await dismiss();await topic.selectOption(id)
  if(id==='june'){await home();await openUnknown()}
  await reply();await reply()
 }
 await trace();await button('Open Activity Logs module').click()
 await expect(page.getByText('Recovery: 20%')).toBeVisible()
 await waitText(button('DISCUSS WITH UNKNOWN'));await button('DISCUSS WITH UNKNOWN').click()
 await reply();await reply()
 await waitText(unknown.getByText("For now, I think we've taken this as far as we can with the recovered data.",{exact:true}))
 await trace();await button('Open Investigation Board').click()
 await expect(button('Select evidence: The Missing Hour')).toBeVisible()
 await page.screenshot({path:test.info().outputPath('missing-hour-board.png'),animations:'disabled'})
 await button('Back to TRACE').click()
 await home();await openUnknown();await dismiss()
}
