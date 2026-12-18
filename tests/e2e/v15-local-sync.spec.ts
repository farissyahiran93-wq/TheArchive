import {packages} from './v151-packages'
import {expect,test,type Page} from '@playwright/test'
import {PGlite} from '@electric-sql/pglite'
import {readFile,readdir} from 'node:fs/promises'

test('isolated browsers restore a PostgreSQL snapshot with simulated OAuth', {tag:'@production'},async({browser,baseURL})=>{
  test.skip(!process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch'),'Requires public build')
  test.setTimeout(120000)
  const db=new PGlite()
  const owner='11111111-1111-4111-8111-111111111111'
  const other='22222222-2222-4222-8222-222222222222'
  const adminId='33333333-3333-4333-8333-333333333333'
  const adminContext=await browser.newContext()
  const first=await browser.newContext({baseURL})
  const second=await browser.newContext({baseURL})
  const errors:string[]=[]
  async function connect(page:Page,id:string) {
    const admin=id===adminId
    const encode=(value:unknown)=>Buffer.from(JSON.stringify(value)).toString('base64url')
    const access = admin ? [encode({alg:'HS256',typ:'JWT'}),encode({sub:id,aal:'aal2',exp:Math.floor(Date.now()/1000)+3600}),encode('local-fixture')].join('.') : 'simulated-'+id
    const user={id,app_metadata:{provider:'google'},user_metadata:{full_name:'Alex'},is_anonymous:false}
    await page.route('https://**/*',async route=>{
      const req=route.request()
      const path=new URL(req.url()).pathname
      const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'}
      if(req.method()==='OPTIONS') return route.fulfill({headers,status:204})
      if(path==='/auth/v1/authorize') return route.fulfill({status:302,headers:{location:baseURL+'/?code=local'}})
      if(path==='/auth/v1/token') return route.fulfill({headers,json:{user,access_token:access,refresh_token:'test',token_type:'bearer',expires_in:3600}})
      if(path==='/auth/v1/user') return route.fulfill({headers,json:user})
      if(path==='/auth/v1/logout') return route.fulfill({headers,status:204})
      const rpc=/^\/rest\/v1\/rpc\/(v(?:12|14|15|151)_\w+)$/.exec(path)?.[1]
      if (!rpc || req.headers().authorization!=='Bearer '+access) return route.abort()
      const args=Object.entries(req.postDataJSON()??{})
      if(args.some(([key])=>!/^(p_\w+|q|chapter|progress|page_no)$/.test(key))) return route.abort()
      const values=args.map(([key,v])=>key==='p_expected' && Array.isArray(v) ? '{'+v.join(',')+'}' : typeof v==='object' && v!==null?JSON.stringify(v):v)
      const call=rpc+'('+args.map(([k],i)=>k+'=> $'+(i+1)).join(',')+')'
      const list=['v12_start_game','v12_read_save','v12_current_profile','v12_list_playthroughs'].includes(rpc)
      try{
        const rows=await db.transaction(async tx=>{
          await tx.exec(`set local role authenticated;set local test.uid='${id}';set local test.aal='${admin?'aal2':'aal1'}'`)
          return (await tx.query(list?'select * from '+call:'select '+call+' as result',values)).rows
        })
        return route.fulfill({headers,json:list?rows:(rows[0] as {result:unknown}).result??null})
      }catch(error){
        errors.push(rpc+' '+String(error))
        return route.fulfill({headers,status:400,json:{message:'Local database error'}})
      }
    })
    if (admin) {
      const origin = 'http://127.0.0.1:'+(process.env.PLAYWRIGHT_COMPAT_PORT ?? Number(process.env.PLAYWRIGHT_PORT??4174)+1)
      const consoleDir=process.env.PLAYWRIGHT_ADMIN_DIR
      if(consoleDir)await page.route(origin+'/**',route=>{
        const path=new URL(route.request().url()).pathname
        if(path==='/admin')return route.fulfill({path:consoleDir+'/index.html'})
        if(/^\/assets\/[a-zA-Z0-9_-]+\.(js|css)$/.test(path))return route.fulfill({path:consoleDir+path})
        return route.abort()
      })
      await page.route('**/api/admin-overview',route=>route.fulfill({json:{
        players:1,playthroughs:1,dailyActive:1,weeklyActive:1,chapterStarts:1,chapterCompletions:0,
        completionRate:0,chapter2Interest:0,fullGameInterest:0
      }}))
      await page.goto(origin+'/admin')
      await page.getByLabel('Email').fill('admin@example.test')
      await page.getByLabel('Password').fill('local-only')
      await page.getByRole('button',{name:'Sign in'}).click()
      return
    }
    await packages(page,access,async chapter=>db.transaction(async tx=>{
      await tx.exec(`set local role authenticated;set local test.uid='${id}';set local test.aal='aal1'`)
      const result=await tx.query<{ok:boolean}>("select v151_runtime('greyhaven',$1::smallint) ok",[chapter])
      return result.rows[0].ok
    }))
    await page.goto('/')
    await page.getByText('Continue with Google').click()
  }
  try{
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key,email text);
      insert into auth.users values('${owner}','one@example.test'),('${other}','two@example.test'),('${adminId}','admin@example.test');
      create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid')::uuid$$;
      create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('app_metadata',jsonb_build_object('provider','google'),'is_anonymous',false,'aal',current_setting('test.aal'))$$;`)
    const files=await readdir('supabase/migrations')
    for(const prefix of ['202612080001','202612080002','202612080003','202612080004','202612080005','202612080006','202612080007','202612080008','202612080026','202612120002','202612160001','202612160002']){
      await db.exec(await readFile('supabase/migrations/'+files.find(f=>f.startsWith(prefix)),'utf8'))
    }
    await db.exec(`create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean);
      insert into storage.buckets select 'chapter-0'||n,'chapter-0'||n,false from generate_series(1,5) n;
      create table storage.objects(bucket_id text);
      alter table storage.objects enable row level security;`)
    await db.exec(await readFile('supabase/migrations/202612170001_v15_delivery_boundary.sql','utf8'))
    await db.exec(await readFile('supabase/migrations/202612170002_v151_release.sql','utf8'))
    await db.exec(`insert into public.admin_users(user_id,role) values('${adminId}','ADMIN')`)
    const a=await first.newPage()
    await connect(a,owner)
    await a.getByText('Save name').click()
    await a.getByText('Begin Investigation').click()
    await a.getByRole('button',{name:'NEW GAME',exact:true}).click()
    await a.getByRole('button',{name:'Unlock phone'}).click()
    await expect.poll(async()=>{await a.evaluate(()=>window.dispatchEvent(new Event('online')));return (await db.query('select save_data from game_saves')).rows.length},{timeout:15000}).toBe(1)
    await a.evaluate(()=>window.dispatchEvent(new Event('online')))
    await expect.poll(async()=>{
      if(errors.length) return errors
      const result=await db.query('select save_data from game_saves')
      return !!(result.rows[0] as {save_data?:{prologue?:unknown}})?.save_data?.prologue
    },{timeout:45000}).toBe(true)
    const b=await second.newPage()
    await connect(b,owner)
    await b.getByText('Restore cloud save').click()
    await expect.poll(async()=>errors.length ? errors : await b.getByText('Continue Investigation').isVisible(),{timeout:8000}).toBe(true)
    await b.getByText('Continue Investigation').click()
    await b.getByRole('button',{name:/CONTINUE GAME/}).click()
    await expect(b.getByRole('button',{name:/Unlock phone|Open Messages/}).first()).toBeVisible()
    await b.reload()
    await b.getByText('Profile',{exact:true}).click()
    const operator=await adminContext.newPage()
    await connect(operator,adminId)
    const supportId=(await db.query<{support_id:string}>('select support_id from players where id=$1',[owner])).rows[0].support_id
    await operator.getByLabel('Player ID, name or email').fill(supportId)
    await operator.getByRole('button',{name:'Search',exact:true}).click()
    await operator.locator('summary').filter({hasText:supportId}).click()
    operator.on('dialog',async dialog=>{
      expect(dialog.message()).toContain(supportId)
      expect(dialog.message()).toContain('Greyhaven')
      await dialog.accept(dialog.type()==='prompt'?'independent-review-fixture':undefined)
    })
    for(const [action,expected] of [
      ['Unlock Greyhaven Episode 2','Chapter 2 · Unlocked'],
      ['Unlock All Greyhaven Episodes','Chapter 5 · Unlocked'],
      ['Revoke Greyhaven Episode 2','Chapter 2 · Locked']
    ]) {
      if(action.startsWith('Unlock')){
        await operator.getByLabel('Payment verified').check()
        await operator.getByPlaceholder('Payment reference').fill('internal-fixture')
      }
      await operator.getByRole('button',{name:action}).click()
      await expect.poll(async()=>errors.length?errors:(await db.query('select * from admin_audit_logs')).rows.length).toBe(action.startsWith('Revoke')?3:action.includes('All')?2:1)
      await b.getByText('Refresh Access').click()
      await expect(b.getByText(expected,{exact:true})).toBeVisible()
    }
    await expect(operator.getByText(/Registered \d+ · New in 7 days \d+ · Active in 7 days \d+/)).toBeVisible()
    await operator.getByRole('button',{name:'Verify completion of Episode 1',exact:true}).click()
    await expect.poll(async()=>errors.length?errors:(await db.query("select * from admin_audit_logs where action='completion_review'")).rows.length).toBe(1)
    await expect(operator.getByText(/Completed 1 · Story in progress/)).toBeVisible()
    await operator.getByText('Payment and access history').click()
    await expect(operator.getByText(/internal-fixture/).first()).toBeVisible()
    await b.getByText('Sign out').click()
    await expect(b.getByText('Continue with Google')).toBeVisible()
    await b.unrouteAll({behavior:'wait'})
    await connect(b,other)
    await b.getByText('Save name').click()
    await b.getByText('My Cases').click()
    await expect(b.getByText(/Begin an investigation from Home/)).toBeVisible()
    expect(errors).toEqual([])
  }finally{
    await adminContext.close()
    await first.close()
    await second.close()
    await db.close()
  }
})
