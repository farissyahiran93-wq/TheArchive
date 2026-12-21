import { expect, type Page } from '@playwright/test'
import { packages } from './v151-packages'

export async function freePlayer(page:Page,baseURL:string){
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
    return contentRequests
}

// The new account shell must never open an unbound legacy save to decide
// which warning to show. Exercise the real login gate and scoped library.
export async function accountBoundary(page:Page,baseURL:string,seed?:{primary?:object,journal?:string}){
 const downloads=await freePlayer(page,baseURL)
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 await page.goto('/?legacyopening=1&gameplaytest=1&devtools=1')
 await expect(button('Continue with Google')).toBeVisible()
 const persisted=async(write:boolean)=>page.evaluate(async({seed,write})=>{
   const key='the-archive-reboot:pending-save:v1'
   if(seed?.journal && write)sessionStorage.setItem(key,seed.journal)
   if(!seed?.primary)return sessionStorage.getItem(key)
   const db=await new Promise<IDBDatabase>((resolve,reject)=>{
     const r=indexedDB.open('the-archive-reboot',1)
     r.onupgradeneeded=()=>r.result.createObjectStore('saves')
     r.onsuccess=()=>resolve(r.result)
     r.onerror=()=>reject(r.error)
   })
   try{
    const tx=db.transaction('saves',write?'readwrite':'readonly')
    const store=tx.objectStore('saves')
    if(write)store.put(seed.primary,'primary')
    const result=store.get('primary')
    await new Promise<void>((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error)})
    return result.result
   }finally{db.close()}
 },{seed,write})
 if(seed)await persisted(true)
 await page.reload()
 await expect(button('Continue with Google')).toBeVisible()
 await expect(page.getByRole('button',{name:/NEW GAME|CONTINUE GAME|Private QA|CHAPTERS & SCENES/})).toHaveCount(0)
 await button('Continue with Google').click()
 await button('Save name').click()
 await button('My Cases').click()
 await expect(page.getByText(/Begin an investigation from Home/)).toBeVisible()
 await button('Profile').click()
 for(const n of [2,3,4,5]){
   await expect(page.getByText('Chapter '+n+' · Locked',{exact:true})).toBeVisible()
   await page.getByRole('button',{name:new RegExp('^Episode '+n+' ·')}).click()
   await expect(page.getByText('Episode locked',{exact:true})).toBeVisible()
   await expect(page.getByRole('button',{name:/Start or continue Episode/})).toHaveCount(0)
   await button('Return to story menu').click()
 }
 await button('Home').click()
 await expect(button('Begin Investigation')).toBeVisible()
 expect(downloads).toEqual([])
 if(seed)expect(await persisted(false)).toEqual(seed.primary??seed.journal)
}
