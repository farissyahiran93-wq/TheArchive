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
  - waiting for getByRole('button', { name: 'Back to inbox', exact: true })
    - locator resolved to <button class="icon-button bare" aria-label="Back to inbox">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - <img alt="" loading="lazy" decoding="async" src="/media/portraits/maya-avatar.webp"/> from <aside aria-live="polite" class="phone-notification-layer" aria-label="Incoming notification">…</aside> subtree intercepts pointer events
  - retrying click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - <img alt="" loading="lazy" decoding="async" src="/media/portraits/eli-avatar.webp"/> from <aside aria-live="polite" class="phone-notification-layer" aria-label="Incoming notification">…</aside> subtree intercepts pointer events
  - retrying click action
    - waiting 20ms
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
- generic [ref=f2e2]:
  - generic [ref=f2e4]:
    - generic "Local time 12:18 AM" [ref=f2e5]: 12:18 AM
    - region "Cipher conversation" [ref=f2e22]:
      - generic [ref=f2e23]:
        - button "Back to inbox" [ref=f2e24] [cursor=pointer]
        - strong [ref=f2e37]: Cipher
        - button "Earlier messages" [ref=f2e38] [cursor=pointer]
      - generic [ref=f2e39]:
        - generic [ref=f2e40]: Are you available?
        - generic [ref=f2e53]: Something has changed.
        - generic [ref=f2e56]: What happened?
        - generic [ref=f2e59]: Another portion of Daniel's archive has become readable.
        - generic [ref=f2e72]: There is a partial document.
        - generic [ref=f2e75]: Its header identifies Axiom Recovery.
        - generic [ref=f2e78]: What kind of document?
        - generic [ref=f2e81]: An internal verification record.
        - generic [ref=f2e94]: The document appears to contain a comparison between two versions of the same record.
        - generic [ref=f2e97]: Was the original deleted?
        - generic [ref=f2e100]: The available copy cannot tell us.
        - generic [ref=f2e113]: Daniel included a note.
        - generic [ref=f2e116]: "\"Same reference. Different account.\""
        - generic [ref=f2e119]: He knew the information was different.
        - generic [ref=f2e122]: That appears to be the case.
        - generic [ref=f2e135]: The revision was created after the original record had already been closed.
        - generic [ref=f2e138]: Does that mean someone reopened it?
        - generic [ref=f2e141]: Most likely.
        - generic [ref=f2e154]: Daniel marked one name in his notes.
        - generic [ref=f2e157]: June Ellis.
        - generic [ref=f2e160]: Do you think Daniel was investigating her?
        - generic [ref=f2e163]: Or investigating something that happened to her.
        - generic [ref=f2e176]: We should not assume the altered information was necessarily the only important part.
        - generic [ref=f2e179]: What else could matter?
        - generic [ref=f2e182]: The reason someone wanted it changed.
        - generic [ref=f2e195]: The previous revision remains inaccessible.
        - generic [ref=f2e198]: So we wait?
        - generic [ref=f2e201]: For that document, yes. Not for everything else.
        - generic [ref=f2e214]: Keep the distinction clear.
        - generic [ref=f2e217]: We have evidence that a record changed.
        - generic [ref=f2e220]: We do not yet know why.
        - generic [ref=f2e223]: But Daniel disappeared after noticing it.
        - generic [ref=f2e226]: Which is why we continue.
        - generic [ref=f2e239]: I will contact you when more becomes available.
        - generic [ref=f2e242]: Thank you.
        - generic [ref=f2e245]: You're welcome.
    - complementary "Incoming notification":
      - generic [ref=f2e258]:
        - button "Open notification from Same Old Chaos" [ref=f2e259] [cursor=pointer]:
          - generic [ref=f2e261]:
            - generic [ref=f2e262]:
              - text: MESSAGES
              - time [ref=f2e263]: now
            - strong [ref=f2e264]: Same Old Chaos
            - generic [ref=f2e265]: Send proof.
        - button "Dismiss notification" [ref=f2e266] [cursor=pointer]
    - navigation "Phone navigation" [ref=f2e270]:
      - button "Go home" [ref=f2e271] [cursor=pointer]
  - status [ref=f2e273]:
    - text: Cloud sync needs attention. Progress remains saved on this device.
    - button "Dismiss cloud notice" [ref=f2e274] [cursor=pointer]: ×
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
> 29 |     if(contact){await dismiss();await button('Back to inbox').click()}
     |                                                               ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  30 |     const row=button('Open '+(thread==='unknown'?'Cipher':chapter3Names[thread])+' conversation')
  31 |     await reveal(row);await dismiss();await row.click()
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