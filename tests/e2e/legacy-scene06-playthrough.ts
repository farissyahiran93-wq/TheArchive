import { expect, type Locator, type Page } from '@playwright/test'
import { newGame, type GameSave } from '../../src/game/types'
import { beginScene01 } from '../../src/game/scene01'
import { masterScene05Action as five } from '../../src/game/masterScene05'
import { masterScene06Action as six } from '../../src/game/masterScene06'

export function legacyScene06Fixture():GameSave {
 let s:GameSave={...beginScene01({...newGame(),masterOpening:true,chapter1Edition:'ch01-v2-10'},0),masterScene04:{version:1,revision:'cinematic',opened:true,beat:10,messages:[],status:'accepted',inspected:false,complete:true,preview:false,traceInstalled:true}}
 const drain=()=>{while(s.masterScene05?.pending)s=five(s,{type:'tick'},s.masterScene05.pending.dueAt)}
 s=five(s,{type:'start'},1000);drain()
 for(let i=0;i<10;i++){
  if(i===4){s=five(s,{type:'archive-accept'},100000);s=five(s,{type:'import-tick'},104000);drain()}
  if(i===6){s=five(s,{type:'open-trace'});s=five(s,{type:'recover'},200000);s=five(s,{type:'recovery-tick'},208000);s=five(s,{type:'recovery-acknowledge'},208001);drain()}
  s=five(five(s,{type:'draft',index:0}),{type:'send'},300000+i*10000);drain()
 }
 return six(s,{type:'start'},500000)
}
export function legacyScene06Dialogue(page:Page) {
 const reveal=async(target:Locator)=>{
  for(let step=0;step<24&&!await target.isVisible();step++)await page.clock.fastForward(5000)
  await expect(target).toBeVisible()
 }
 const replies=page.locator('.scene01-options .opening-choice')
 const send=page.getByRole('button',{name:'Send',exact:true})
 const submit=async()=>{
  await reveal(replies.first())
  await expect(replies).toHaveCount(3)
  await replies.first().click()
  await expect(replies.first()).toHaveClass(/selected/)
  await expect(send).toBeEnabled()
  const playerLines=page.locator('.conversation-line.outgoing .opening-bubble')
  const count=await playerLines.count()
  await send.click()
  await expect(playerLines).toHaveCount(count+1)
 }
 const discuss=async(topics:readonly string[])=>{
  const discussion=page.getByLabel('Choose a discussion')
  for(const topic of topics){
   await reveal(discussion)
   await discussion.selectOption(topic)
   await submit()
   await submit()
  }
  await reveal(page.getByText('Let me know what you find.',{exact:true}))
 }
 const finish=async()=>{
  await submit()
  await reveal(page.getByText('Ask Sophie when you are ready. I will keep your timeline private.',{exact:true}))
 }
 return { discuss, finish, reveal, submit }
}
