import { expect,test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { readPrimarySave } from './scene01-helper'
import { playV13Episode2 } from './v13-episode2-helper'
import { playV13Episode3 } from './v13-episode3-helper'
import { playEpisode4 } from './v13-episode4-helper'
import { playV13Episode5 } from './v13-episode5-helper'
import { packages } from './v151-packages'

for(const chapter of [2,3,4,5])test('Greyhaven protected resume '+chapter,{tag:'@production'},async({page})=>{
  test.skip(!(process.env.PLAYWRIGHT_QA_OPENING==='1'||process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch')),'Requires public candidate')
  const full=process.env.V151_FULL==='1'
  const id='11111111-1111-4111-8111-111111111111'
  const user={id,is_anonymous:false,app_metadata:{provider:'google'},user_metadata:{}}
  const session={user,access_token:'test.player.only',refresh_token:'local',token_type:'bearer',expires_at:Math.floor(Date.now()/1000)+86400}
  const {save,capturedAt}=JSON.parse(await readFile('dist-ssr/qa-entries/'+chapter+'.json','utf8'))
  if(full){test.setTimeout(600000);await page.clock.install({time:capturedAt})}
  save.cloudSyncSuspended=true
  await page.addInitScript(value=>localStorage.setItem('greyhaven-google-v14',JSON.stringify(value)),session)
  let allowed=false
  const grants=Array.from({length:chapter-1},(_,i)=>i+2)
  await page.route('https://**/*',route=>{
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
    if(route.request().method()==='OPTIONS')return route.fulfill({headers,status:204})
    const path=new URL(route.request().url()).pathname
    if(path==='/auth/v1/user')return route.fulfill({headers,json:user})
    if(path.endsWith('/v15_profile'))return route.fulfill({headers,json:{id:'GH-LOCAL-TEST1',name:'Alex',story:'greyhaven',chapters:allowed?grants:[],catalog:[{id:'greyhaven',status:'testing',sort_order:1}]}})
    return route.abort()
  })
  await packages(page,session.access_token,async n=>allowed && grants.includes(n))
  await page.goto('/')
  await expect(page.getByText('Begin Investigation')).toBeVisible()
  // Write only into this disposable browser context. No fixture enters the candidate.
  await page.evaluate(async({id,save})=>{
    const request=indexedDB.open('the-archive-reboot:'+id)
    await new Promise<void>((resolve,reject)=>{
      request.onsuccess=()=>{
        const tx=request.result.transaction('saves','readwrite')
        tx.objectStore('saves').put(save,'primary')
        tx.oncomplete=()=>{request.result.close();resolve()}
        tx.onerror=()=>reject(tx.error)
      }
    })
  },{id,save})
  await page.reload()
  await page.getByText('Continue Investigation').click()
  const dialog=page.getByRole('dialog')
  await expect(dialog.getByText('Episode locked')).toBeVisible()
  await expect(dialog.getByText('Copy Player ID')).toBeVisible()
  await expect(page.getByText('NEW GAME')).toHaveCount(0)
  allowed=true
  await dialog.getByText('Refresh Access').click()
  await dialog.getByText('Start or continue Episode '+chapter).click()
  await page.getByRole('button',{name:/CONTINUE GAME/}).click()
  const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
  if(await unlock.isVisible())await unlock.click()
  await expect(page.getByRole('button',{name:'Open Messages'}).first()).toBeVisible()
  await expect(page.getByText('QA Testing Mode')).toHaveCount(0)
  if (full) {
    const resume=page.getByRole('button',{name:'Continue Investigation'})
    await page.addLocatorHandler(resume,async()=>{await resume.click()})
    if(chapter>2)await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
    if(chapter===2)await playV13Episode2(page)
    if(chapter===3)await playV13Episode3(page)
    if(chapter===4)await playEpisode4(page,true,true)
    if(chapter===5)await playV13Episode5(page,true,true)
    await page.removeLocatorHandler(resume)
    if (chapter<5) {
      const next=chapter+1
      await page.getByRole('button',{name:'Continue to Episode 0'+next}).click()
      await expect(dialog.getByText('Episode locked')).toBeVisible()
      grants.push(next)
      await dialog.getByText('Refresh Access').click()
      await dialog.getByText('Start or continue Episode '+next).click()
      await expect(dialog).toHaveCount(0)
      await expect.poll(async()=>(await readPrimarySave(page)).deliveredEvents.includes('TA-V13-EP0'+next+'-PRIVATE-START'),{timeout:12000}).toBe(true)
    }
  }
  allowed=false
  await page.evaluate(()=>window.dispatchEvent(new Event('account-refresh')))
  await expect(dialog.getByText('Episode locked')).toBeVisible()
  await dialog.getByText('Return to story menu').click()
  await expect(page.getByText('Continue Investigation')).toBeVisible()
})
