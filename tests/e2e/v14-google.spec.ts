import { test, expect } from '@playwright/test'

for (const width of [360,1280]) {
  test('public Google gate at '+width, {tag:'@production'},async({page,baseURL})=>{
    test.skip(!(process.env.PLAYWRIGHT_QA_OPENING==='1'||process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch')), 'Public candidate only')
    await page.setViewportSize({width,height:800})
    const requests:string[]=[]
    page.on('request',request=>requests.push(request.url()))
    await page.route('https://**/*',route=>route.abort())
    await page.goto('/')
    const login = page.getByRole('button',{name:'Continue with Google'})
    await expect(login).toBeVisible()
    await page.reload()
    await expect(login).toBeVisible()
    expect(requests.some(url=>url.includes('GameEntry-'))).toBe(false)
    const oauth = page.waitForRequest(r=>r.url().includes('/auth/v1/authorize'))
    await login.click()
    const url = new URL((await oauth).url())
    expect(url.searchParams.get('provider')).toBe('google')
    expect(url.searchParams.get('redirect_to')).toBe(baseURL+'/')
    expect(url.searchParams.get('code_challenge')).toBeTruthy()
  })
}

test('Google session succeeds but the profile RPC is missing', {tag:'@production'}, async({page,baseURL})=>{
  test.skip(!(process.env.PLAYWRIGHT_QA_OPENING==='1'||process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch')), 'Public candidate only')
  const user = {id:'11111111-1111-4111-8111-111111111111',is_anonymous:false,
    app_metadata:{provider:'google'},user_metadata:{}}
  const calls:string[]=[]
  let available=false
  await page.route('**/api/protected-content',route=>{
    calls.push('content')
    return route.abort()
  })
  await page.route('https://**/*',route=>{
    const request=route.request()
    const path=new URL(request.url()).pathname
    const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
    if(request.method()==='OPTIONS')return route.fulfill({headers,status:204})
    calls.push(request.method()+' '+path)
    if(path==='/auth/v1/authorize')return route.fulfill({status:302,headers:{location:baseURL+'/?code=test'}})
    if(path==='/auth/v1/token')return route.fulfill({headers,json:{access_token:'local.test.only',refresh_token:'fixture',token_type:'bearer',expires_in:3600,user}})
    if(path==='/auth/v1/user')return route.fulfill({headers,json:user})
    if(path==='/rest/v1/rpc/v15_profile')return available
      ? route.fulfill({headers,json:{id:'GH-TEST-ONLY',story:'greyhaven',name:null,chapters:[]}})
      : route.fulfill({headers,status:404,json:{code:'PGRST202',message:'Internal database details'}})
    return route.abort()
  })
  await page.goto('/')
  await page.getByRole('button',{name:'Continue with Google'}).click()
  await expect(page.getByRole('status')).toHaveText('Google sign-in succeeded, but the player profile service is unavailable. Contact support.')
  expect(calls).toEqual(['GET /auth/v1/authorize','POST /auth/v1/token','GET /auth/v1/user','POST /rest/v1/rpc/v15_profile'])
  await expect(page.getByLabel('In-game name')).toHaveCount(0)
  await expect(page.getByText('Choose Your Investigation')).toHaveCount(0)
  available=true
  await page.getByRole('button',{name:'Retry'}).click()
  await expect(page.getByLabel('In-game name')).toBeVisible()
  expect(calls.slice(4)).toEqual(['GET /auth/v1/user','POST /rest/v1/rpc/v15_profile'])
})
