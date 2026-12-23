import type { Page } from '@playwright/test'

// Live tests write data. Refuse a missing target, a reused production build,
// or either long-lived project even if the live flag was set accidentally.
export async function isolateLiveBackend(page: Page) {
 const value=process.env.VITE_SUPABASE_URL
 if(!value || !process.env.VITE_SUPABASE_ANON_KEY || process.env.PLAYWRIGHT_RELEASE_DIR)
  throw Error('Live tests need an explicit disposable backend and a fresh build')
 const url=new URL(value)
 if(url.origin!==process.env.QA_DISPOSABLE_ORIGIN ||
    !(/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url.origin) || /^http:\/\/127\.0\.0\.1:\d+$/.test(url.origin)) ||
    ['pekrbzxfcxtcrdpvvxaw','qtzltlqzayvcvnsgsdjw'].includes(url.hostname.split('.')[0]))
  throw Error('Refusing non-disposable live backend')
 const local='http://127.0.0.1:'+(process.env.PLAYWRIGHT_PORT||4174)
 await page.context().route('**/*',route=>{
  const dest=new URL(route.request().url())
  return dest.origin===url.origin || dest.origin===local ? route.continue() : route.abort()
 })
 return url.origin
}
