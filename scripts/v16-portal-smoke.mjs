// Browser integration, synthetic Auth and RPC responses. No network passthrough.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const origin='https://portal.invalid'
const user={id:'11111111-1111-4111-8111-111111111111',is_anonymous:false,app_metadata:{provider:'google'},user_metadata:{}}
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url')
const jwt=[encode({alg:'HS256',typ:'JWT'}),encode({sub:user.id,aal:'aal2',exp:Math.floor(Date.now()/1000)+3600}),encode('fixture')].join('.')
try{
 for(const role of ['player','admin','owner']){
  const page=await browser.newPage({serviceWorkers:'block'})
  page.setDefaultTimeout(12000)
  let admin=false,name=null,consoles=0
  await page.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url()),path=url.pathname
   if(url.origin===origin){
    if(req.isNavigationRequest())admin=path==='/admin'
    const file=['/','/admin'].includes(path)?'/index.html':path
    if(!/^\/(assets\/[\w.-]+|index\.html)$/.test(file))return route.abort()
    try{return await route.fulfill({body:await readFile('dist-ssr/v16-'+(admin?'admin':'public')+file),contentType:file.endsWith('html')?'text/html':file.endsWith('css')?'text/css':'text/javascript'})}
    catch{return route.abort()}
   }
   if(url.origin!=='https://example.supabase.co')return route.abort()
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
   if(req.method()==='OPTIONS')return route.fulfill({headers,status:204})
   if(path==='/auth/v1/authorize'){
    assert.equal(url.searchParams.get('provider'),'google')
    return route.fulfill({status:302,headers:{location:origin+'/?code=fixture'}})
   }
   const reply=json=>route.fulfill({headers,json})
   if(path==='/auth/v1/token')return reply({access_token:jwt,refresh_token:'fixture',token_type:'bearer',expires_in:3600,user})
   if(path==='/auth/v1/user')return reply(user)
   if(path==='/auth/v1/logout')return route.fulfill({headers,status:204})
   if(path==='/rest/v1/rpc/v16_account')return reply({role,id:'GH-FIXTURE',story:'greyhaven',chapters:[],name,catalog:[{id:'greyhaven',status:'published',version:'V13',sort_order:1}]})
   if(path==='/rest/v1/rpc/v14_profile'){name=req.postDataJSON().p_name;return reply({})}
   if(path==='/rest/v1/rpc/v16_role')return reply(role)
   if(path==='/rest/v1/rpc/v16_console'){consoles++;return reply({role,players:2,runs:1,events:3,stories:[],payments:[],audit:[]})}
   return route.abort()
  })
  try{
   await page.goto(origin)
   const button=name=>page.getByRole('button',{name,exact:true})
   await button('Continue with Google').click()
   if(role==='player'){
    await page.getByLabel('In-game name').fill('Detective')
    await page.locator('form button').first().click()
    const profile=async()=>{
     await button('Profile').click()
     await page.getByText('Player ID · GH-FIXTURE').waitFor()
    }
    await profile()
    await page.reload()
    await profile()
    await button('Sign out').click()
    await button('Continue with Google').click()
    await profile()
    await page.goto(origin+'/admin')
    await page.getByText('Administrator access required.').waitFor()
    assert.equal(consoles,0)
   }else{
    await page.getByText('Overview · '+role).waitFor()
    assert.equal(page.url(),origin+'/admin')
    assert.equal(await page.getByText('Administrator access',{exact:true}).count(),role==='owner'?1:0)
   }
   console.log(role,'portal passed')
  }catch(error){console.error(role,page.url().split('?')[0],(await page.locator('body').innerText()).slice(0,220));throw error}
  finally{await page.close()}
 }
}finally{await browser.close()}
