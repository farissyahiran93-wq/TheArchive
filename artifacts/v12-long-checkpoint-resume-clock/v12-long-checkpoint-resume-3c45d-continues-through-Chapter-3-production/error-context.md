# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v12-long-checkpoint-resume.spec.ts >> authentic V10 checkpoint continues through Chapter 3
- Location: tests\e2e\v12-long-checkpoint-resume.spec.ts:9:1

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Continue to Chapter 3', exact: true })

```

# Page snapshot

```yaml
- generic [ref=f2e4]:
  - generic "Local time 11:57 PM" [ref=f2e5]: 11:57 PM
  - region "TRACE Digital Evidence Analyzer" [ref=f2e22]:
    - generic [ref=f2e23]:
      - button "Home" [ref=f2e24] [cursor=pointer]:
        - generic [ref=f2e27]: Phone
      - generic [ref=f2e28]:
        - generic [ref=f2e29]: GREYHAVEN · LOCAL WORKSPACE
        - strong [ref=f2e30]: TRACE / FORENSIC VIEWER
        - generic [ref=f2e31]: "Recovery: 40%"
    - generic [ref=f2e37]:
      - generic [ref=f2e38]:
        - generic [ref=f2e39]:
          - text: RECOVERY OPERATION
          - heading "Daniel’s phone archive" [level=1] [ref=f2e40]
          - paragraph [ref=f2e41]: Source unverified · results remain on this device
        - generic [ref=f2e42]:
          - strong [ref=f2e43]: 40%
          - text: RECOVERED
        - progressbar "Dashboard archive recovery" [ref=f2e44]
      - region "Campaign recovery missions" [ref=f2e46]:
        - heading "Recovery missions" [level=2] [ref=f2e47]
        - navigation "Recovery missions" [ref=f2e48]:
          - button "Replay level 1" [ref=f2e49] [cursor=pointer]
          - button "Replay level 2" [ref=f2e50] [cursor=pointer]
          - button "Replay level 3" [ref=f2e51] [cursor=pointer]
          - button "Replay level 4" [ref=f2e52] [cursor=pointer]
          - button "Replay level 5" [ref=f2e53] [cursor=pointer]
          - button "Replay level 6" [ref=f2e54] [cursor=pointer]
          - button "Replay level 7" [ref=f2e55] [cursor=pointer]
          - button "Replay level 8" [ref=f2e56] [cursor=pointer]
      - generic [ref=f2e57]:
        - heading "Modules" [level=2] [ref=f2e58]
        - generic [ref=f2e59]: FIRST PASS / 40%
      - generic [ref=f2e60]:
        - button "Open Messages module" [ref=f2e61] [cursor=pointer]:
          - strong [ref=f2e66]: Messages
          - generic [ref=f2e67]: PARTIAL
        - button "Open Notes module" [ref=f2e68] [cursor=pointer]:
          - strong [ref=f2e73]: Notes
          - generic [ref=f2e74]: PARTIAL
        - button "Open Activity Logs module" [ref=f2e75] [cursor=pointer]:
          - strong [ref=f2e79]: Activity Logs
          - generic [ref=f2e80]: PARTIAL
        - button "Open Call History module" [disabled] [ref=f2e81]:
          - strong [ref=f2e85]: Call History
          - generic [ref=f2e86]: LOCKED
        - button "Open Gallery module" [disabled] [ref=f2e87]:
          - strong [ref=f2e91]: Gallery
          - generic [ref=f2e92]: LOCKED
        - button "Open Documents module" [ref=f2e93] [cursor=pointer]:
          - strong [ref=f2e98]: Documents
          - generic [ref=f2e99]: PARTIAL
        - button "Open Audio module" [ref=f2e100] [cursor=pointer]:
          - strong [ref=f2e103]: Audio
          - generic [ref=f2e104]: PARTIAL
        - button "Open Contacts module" [disabled] [ref=f2e105]:
          - strong [ref=f2e112]: Contacts
          - generic [ref=f2e113]: LOCKED
        - button "Open Investigation Board" [ref=f2e114] [cursor=pointer]:
          - strong [ref=f2e121]: Investigation Board
          - generic [ref=f2e122]: LOCAL
      - generic [ref=f2e123]:
        - heading "Record history" [level=2] [ref=f2e124]
        - strong [ref=f2e125]: POST-VERIFICATION MODIFICATION DETECTED
        - paragraph [ref=f2e126]: Affected entry · starred contact
        - paragraph [ref=f2e127]: Operator · unavailable
        - paragraph [ref=f2e128]: Reason · unknown
        - paragraph [ref=f2e129]: The recovered event concerns the export. The state of Daniel’s live contacts remains unknown.
      - generic [ref=f2e130]:
        - heading "Previous revision located" [level=2] [ref=f2e131]
        - paragraph [ref=f2e132]: SOURCE VERIFICATION REQUIRED
        - strong [ref=f2e133]: ACCESS LOCKED
        - paragraph [ref=f2e134]: Recovery · 40%
        - button "View chapter ending" [ref=f2e135] [cursor=pointer]
    - generic [ref=f2e136]:
      - generic [ref=f2e137]: LOCAL ANALYSIS
      - generic [ref=f2e141]: SOURCE UNVERIFIED
  - navigation "Phone navigation" [ref=f2e142]:
    - button "Go home" [ref=f2e143] [cursor=pointer]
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
> 18 |  await button('Continue to Chapter 3').click()
     |                                        ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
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