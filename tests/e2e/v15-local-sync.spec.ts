import {expect,test} from '@playwright/test'
import {withPlatform} from './v151-local-platform'

test('isolated browsers restore a PostgreSQL snapshot with simulated OAuth', {tag:'@production'},async({browser,baseURL})=>{
  test.skip(!(process.env.PLAYWRIGHT_QA_OPENING==='1'||process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch')),'Requires public build')
  test.setTimeout(120000)
  await withPlatform(browser,baseURL!,async({first,second,adminContext,connect,owner,other,adminId,db,errors})=>{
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
  })
})
