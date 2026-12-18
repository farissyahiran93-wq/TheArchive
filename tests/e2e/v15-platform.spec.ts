import { packages } from './v151-packages'
import { expect, test } from '@playwright/test'

for (const width of [360,1280]) {
  test.describe('Viewport '+width,()=>{
  test.use({isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1})
  test('V15 simulated Google callback and platform navigation '+width,{tag:'@production'},async({page,baseURL})=>{
    test.skip(!process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch'),'Public candidate only')
    await page.setViewportSize({width,height:820})
    let name:string|null = null
    const user = {id:'11111111-1111-4111-8111-111111111111',is_anonymous:false,
      app_metadata:{provider:'google'},user_metadata:{full_name:'Alya'}}
    await page.route('https://**/*',async route=>{
      const request = route.request()
      const path = new URL(request.url()).pathname
      const headers = {'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
      if(request.method()==='OPTIONS') return route.fulfill({headers,status:204})
      if(path==='/auth/v1/authorize') return route.fulfill({status:302,headers:{location:baseURL+'/?code=test'}})
      if(path==='/auth/v1/token') return route.fulfill({headers,json:{access_token:'local.test.only',refresh_token:'fixture',token_type:'bearer',expires_in:3600,user}})
      if(path==='/auth/v1/user') return route.fulfill({headers,json:user})
      if(path.endsWith('/v14_profile')) name=request.postDataJSON()?.p_name??name
      if(path.endsWith('/v15_profile') || path.endsWith('/v14_profile')) return route.fulfill({headers,json:{name,id:'GH-TEST-ONLY',story:'greyhaven',chapters:[],catalog:[{id:'greyhaven',status:'testing',sort_order:1}]}})
      return route.abort()
    })
    const contentRequests:string[]=[]
    page.on('request',request=>{
      if(new URL(request.url()).pathname==='/api/protected-content')contentRequests.push(request.url())
    })
    await packages(page,'local.test.only',async chapter=>chapter===1)
    await page.goto('/')
    const button=(name:string)=>page.getByRole('button',{name,exact:true})
    await expect(button('Continue with Google')).toBeVisible()
    await expect(button('NEW GAME')).toHaveCount(0)
    await button('Continue with Google').click()
    await expect(page.getByLabel('In-game name')).toHaveValue('Alya')
    await page.getByLabel('In-game name').fill('Alya Tan')
    await button('Save name').click()
    await expect(page.getByText('Choose Your Investigation')).toBeVisible()
    await expect(page.getByText('Coming Soon',{exact:true})).toHaveCount(2)
    await expect(page.locator('.archive-upcoming :is(button,a)')).toHaveCount(0)
    await page.screenshot({scale:'css',fullPage:true,path:'dist-ssr/v15-home-'+width+'.png'})
    await button('My Cases').click()
    await expect(page.getByText(/Begin an investigation from Home/)).toBeVisible()
    await button('Profile').click()
    await expect(page.getByText(/Alya Tan/)).toBeVisible()
    await expect(page.getByText(/GH-TEST-ONLY/)).toBeVisible()
    await button('Home').click()
    await expect(button('NEW GAME')).toHaveCount(0)
    expect(contentRequests).toHaveLength(0)
    await button('Begin Investigation').click()
    await expect(button('NEW GAME')).toBeVisible()
    await button('Back to TheArchive').click()
    await expect(button('Begin Investigation')).toBeVisible()
    await page.reload()
    await button('Begin Investigation').click()
    await button('NEW GAME').click()
    await button('Unlock phone').click()
    await expect(button('Open Messages').first()).toBeVisible()
    const beforeReload=contentRequests.length
    await page.reload()
    await expect(page.getByText('Choose Your Investigation')).toBeVisible()
    await expect(button('NEW GAME')).toHaveCount(0)
    expect(contentRequests).toHaveLength(beforeReload)
    await button('My Cases').click()
    await button('Continue Investigation').click()
    await expect(page.getByRole('button',{name:/CONTINUE GAME/})).toBeEnabled()
    await button('Back to TheArchive').click()
    await button('Continue Investigation').click()
    await button('NEW GAME').click()
    await expect(page.getByRole('dialog',{name:'Start again?'})).toBeVisible()
    await button('Cancel').click()
    await page.getByRole('button',{name:/CONTINUE GAME/}).click()
    await expect(page.getByRole('button',{name:/Unlock phone|Open Messages/}).first()).toBeVisible()
  })
  })
}
