import { test, expect } from '@playwright/test'

for (const width of [360,1280]) {
  test('public Google gate at '+width, {tag:'@production'},async({page})=>{
    test.skip(!process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch'), 'Public candidate only')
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
    expect(url.searchParams.get('code_challenge')).toBeTruthy()
  })
}
