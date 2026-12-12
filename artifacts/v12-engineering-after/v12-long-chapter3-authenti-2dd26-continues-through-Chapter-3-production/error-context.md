# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v12-long-chapter3.spec.ts >> authentic V10 checkpoint continues through Chapter 3
- Location: tests\e2e\v12-long-chapter3.spec.ts:9:1

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Open Sophie Mercer conversation', exact: true })
    - locator resolved to <button class="thread-row" aria-label="Open Sophie Mercer conversation">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action
    - click action done
    - waiting for scheduled navigations to finish

```

# Page snapshot

```yaml
- generic [ref=f1e4]:
  - generic "Local time 11:55 PM" [ref=f1e5]: 11:55 PM
  - region "Sophie Mercer conversation" [ref=f1e22]:
    - generic [ref=f1e23]:
      - button "Back to inbox" [ref=f1e24] [cursor=pointer]
      - strong [ref=f1e28]: Sophie Mercer
      - button "Earlier messages" [ref=f1e29] [cursor=pointer]
    - generic [ref=f1e30]:
      - generic [ref=f1e31]: Hey.
      - generic [ref=f1e35]: Are you still awake?
      - generic [ref=f1e38]: I've been thinking about that recording.
      - status "Sophie Mercer is typing" [ref=f1e41]
  - navigation "Phone navigation" [ref=f1e47]:
    - button "Go home" [ref=f1e48] [cursor=pointer]
```

# Test source

```ts
  1  | import { expect, type Page, type TestInfo } from '@playwright/test'
  2  | import { recoverBeforeScene } from './v11-recovery-playthrough'
  3  | import { chapter3Screenplay } from '../../src/content/chapter3Screenplay'
  4  | import { chapter3Names } from '../../src/game/chapter3'
  5  | import { readPrimarySave, reloadScene } from './scene01-helper'
  6  | 
  7  | export async function playChapter3(page:Page,info:TestInfo,entry:'chapter2-ending'|'phone-home'='chapter2-ending',v11=false) {
  8  |  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  9  |  const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
  10 |  const reveal=async(target:ReturnType<typeof button>)=>{
  11 |   for(let i=0;i<30&&!await target.isVisible();i++)await page.clock.fastForward(14000)
  12 |   await expect(target).toBeVisible()
  13 |  }
  14 |  await button('Open TRACE').click()
  15 |  if(v11)await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','40')
  16 |  else await expect(page.getByText('Recovery: 40%')).toBeVisible()
  17 |  if(entry==='phone-home')await button('Go home').click()
  18 |  await button('Continue to Chapter 3').click()
  19 |  const openMessages=button('Open Messages').first()
  20 |  if(entry==='chapter2-ending')await openMessages.click()
  21 |  let contact=''
  22 |  for(const [scene,turns] of chapter3Screenplay){
  23 |   if(v11&&(scene===23||scene===28)){
  24 |    await recoverBeforeScene(page,scene===23?5:6,dismiss)
  25 |    contact=''
  26 |   }
  27 |   for(const [index,[thread,,,]] of turns.entries()){
  28 |    if(contact!==thread){
  29 |     if(contact){await dismiss();await button('Back to inbox').click()}
  30 |     const row=button('Open '+(thread==='unknown'?'Cipher':chapter3Names[thread])+' conversation')
> 31 |     await reveal(row);await dismiss();await row.click()
     |                                                 ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  32 |     contact=thread
  33 |    }
  34 |    const choices=page.getByRole('region',{name:(thread==='unknown'?'Cipher':chapter3Names[thread])+' conversation'}).locator('.scene01-options button')
  35 |    await reveal(choices.first())
  36 |    await expect(choices).toHaveCount(3)
  37 |    await dismiss()
  38 |    const choice=choices.nth(index%3),label=await choice.textContent()
  39 |    await choice.click()
  40 |    if(scene===21&&index===1){
  41 |     const persisted=await readPrimarySave(page)
  42 |     if(persisted.chapter3?.draft!==index%3)console.log('Draft persistence diagnostic:',await page.evaluate(() => ({ journalError:(window as Window & {journalWriteError?:string}).journalWriteError ?? 'none observed', pending:sessionStorage.getItem('the-archive-reboot:pending-save:v1') !== null })))
  43 |     expect(persisted.chapter3?.draft).toBe(index%3)
  44 |     await reloadScene(page,true)
  45 |     await button('Open Messages').first().click()
  46 |     await dismiss();await button('Open Sophie Mercer conversation').click()
  47 |     await expect(button(label!)).toHaveAttribute('aria-pressed','true')
  48 |    }
  49 |    await button('Send').click()
  50 |    if(scene===23&&index===1||scene===28&&index===1){
  51 |     await dismiss();await button('Go home').click();await button('Open TRACE').click()
  52 |     if(v11)await button('OPEN RECOVERED ARCHIVE').click()
  53 |     await expect(page.getByText('Recovery: '+(scene===23?'50%':'60%'))).toBeVisible()
  54 |     const traceBack=button('BACK TO TRACE')
  55 |     if(await traceBack.isVisible())await traceBack.click()
  56 |     await button('Open Documents module').click()
  57 |     await expect(page.getByText(scene===23?'Access locked':'Earlier Revision',{exact:true})).toBeVisible()
  58 |     if(scene===28){
  59 |      await page.getByText('Earlier Revision',{exact:true}).click()
  60 |      await expect(page.getByText(/earliest available version/)).toBeVisible()
  61 |     }
  62 |     await page.screenshot({path:info.outputPath('trace-'+scene+'.png')})
  63 |     await button('Go home').click();await button('Open Messages').first().click();contact=''
  64 |    }
  65 |   }
  66 |  }
  67 |  await dismiss()
  68 |  await button('Back to inbox').click()
  69 |  await button('Open Unknown Number conversation').click()
  70 |  const ending=page.getByRole('dialog',{name:'Chapter 3 complete'})
  71 |  await reveal(ending)
  72 |  await page.screenshot({path:info.outputPath('chapter3-ending.png')})
  73 |  expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH04-ELIGIBLE')
  74 |  await reloadScene(page,true)
  75 |  await button('Chapter 3 complete · View ending').click()
  76 |  await expect(ending).toContainText('The Buried Truth')
  77 | }
  78 | 
```