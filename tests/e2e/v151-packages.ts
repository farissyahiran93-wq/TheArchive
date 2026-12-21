import type { Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { expect } from '@playwright/test'

// Test-only Storage transport. No public test route or runtime bypass.
export async function packages(page:Page, token:string, allowed:(chapter:number)=>Promise<boolean>) {
  const root='dist-ssr/v15-delivery/'
  const opening=process.env.PLAYWRIGHT_QA_OPENING==='1'?'dist-ssr/playwright-opening/':root
  const manifest=JSON.parse(await readFile(opening+'runtime-manifest.json','utf8'))
  const media=JSON.parse(await readFile(root+'manifest.json','utf8'))
  let origin=''
  page.on('request',request=>{
    const url=new URL(request.url())
    if(url.pathname.endsWith('/rpc/v15_profile'))origin=url.origin
  })
  const signed=new Set<string>()
  await page.route('**/api/protected-content',async route=>{
    const req=route.request()
    const {story,chapter,asset}=req.postDataJSON()
    const entry=manifest[asset]??media[asset]
    expect(req.headers().authorization).toBe('Bearer '+token)
    if (story!=='greyhaven'||entry?.chapter!==chapter||!await allowed(chapter))return route.fulfill({status:403})
    const path='chapter-0'+chapter+'/'+entry.path
    signed.add(path)
    return route.fulfill({json:{sha256:entry.sha256,url:origin+'/storage/v1/object/sign/'+path+'?token=fixture'}})
  })
  await page.route('**/storage/v1/object/sign/**', async route=>{
    const path=new URL(route.request().url()).pathname.split('/sign/')[1]
    if(!signed.has(path))return route.fulfill({status:403})
    return route.fulfill({headers:{'access-control-allow-origin':'*'},body:await readFile((path.startsWith('chapter-01/')?opening:root)+path)})
  })
}
