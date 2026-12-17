import { masterScene07Action as stepSophie } from '../../src/game/masterScene07'
import { expect, type Page } from '@playwright/test'
import { newGame, type GameSave } from '../../src/game/types'
import { scene01Nodes } from '../../src/content/scene01'
import { beginLegacyScene01 as beginScene01, deliverScene01, scene01Invitation, sendScene01Choice } from '../../src/game/scene01'
import { activityEvents, missingHourSources } from '../../src/content/masterScene06'
import { masterScene06Action } from '../../src/game/masterScene06'
import { masterScene05Action } from '../../src/game/masterScene05'

export const sceneTime = Date.parse('2026-10-21T12:00:00Z')
export function sceneNow(save: GameSave): number { return Math.max(sceneTime, ...(save.prologue?.scene01?.messages.map(line => line.at) ?? []), ...(save.prologue?.scene01?.groupMessages.map(line => line.at) ?? [])) + 100 }
export function settleScene(save: GameSave): GameSave {
  for (let i = 0; i < 100; i++) { const due = save.prologue?.scene01?.queue[0]?.dueAt; if (due === undefined) return save; save = deliverScene01(save, due) }
  throw new Error('Scene queue did not settle')
}
/** Drive the cinematic archive conversation through explicit choices and consent. */
export function prepareMasterScene05Recovery(save:GameSave):GameSave {
 let next=masterScene05Action(save,{type:'start'})
 if(next.masterScene05?.conversationRevision==='archive-v3'){
  const drain=()=>{while(next.masterScene05?.pending)next=masterScene05Action(next,{type:'tick'},next.masterScene05.pending.dueAt)}
  const send=()=>{next=masterScene05Action(next,{type:'draft',index:0});next=masterScene05Action(next,{type:'send'},10000);drain()}
  drain();for(let i=0;i<4;i++)send()
  next=masterScene05Action(next,{type:'archive-accept'},1000);next=masterScene05Action(next,{type:'import-tick'},5000);drain()
  for(let i=0;i<2;i++)send()
  return next
 }
 if(next.masterScene05?.directImport){next=masterScene05Action(next,{type:'archive-accept'},1000);return masterScene05Action(next,{type:'import-tick'},5000)}
 const settle=()=>{while(next.masterScene05?.pending)next=masterScene05Action(next,{type:'tick'},next.masterScene05.pending.dueAt)}
 settle()
 for(let i=0;i<8;i++){
  if(i===3)next=masterScene05Action(next,{type:'archive-accept'})
  next=masterScene05Action(next,{type:'draft',index:0})
  next=masterScene05Action(next,{type:'send'})
  settle()
 }
 if(next.masterScene05?.beat!==8||next.masterScene05.archiveStatus!=='accepted')throw new Error('Scene 5 archive conversation did not complete')
 return next
}
export function completeMasterScene06(save: GameSave): GameSave {
  function settleActivityReplies(next: GameSave) {
    for (let i = 0; i < 100; i++) {
      const due = next.masterScene06?.pending?.dueAt
      if (due === undefined) return next
      next = masterScene06Action(next, { type: 'tick' }, due)
    }
    throw new Error('Scene 6 reply queue did not settle')
  }
  if(save.masterScene05?.conversationRevision==='archive-v3'&&!save.masterScene05.complete){
    while(save.masterScene05?.pending)save=masterScene05Action(save,{type:'tick'},save.masterScene05.pending.dueAt)
    for(let i=0;i<4&&!save.masterScene05?.complete;i++){
      save=masterScene05Action(save,{type:'draft',index:0});save=masterScene05Action(save,{type:'send'})
      while(save.masterScene05?.pending)save=masterScene05Action(save,{type:'tick'},save.masterScene05.pending.dueAt)
    }
  }
  let next = settleActivityReplies(masterScene06Action(save, { type: 'start' }))
  next = masterScene06Action(next, { type: 'recover' })
  if(next.masterScene06?.scriptVersion==='ch1-s5-s6-v3'){
    for(const topic of ['maya','sophie','lucas','june'] as const){
      next=masterScene06Action(next,{type:'topic',topic})
      for(let i=0;i<2;i++){next=masterScene06Action(next,{type:'draft',index:0});next=settleActivityReplies(masterScene06Action(next,{type:'send'}))}
    }
    next=masterScene06Action(next,{type:'inspect-gap'})
  }else if(next.masterScene06?.firstPass20){
    for(let i=0;i<8;i++){
      next=masterScene06Action(next,{type:'draft',index:0})
      next=settleActivityReplies(masterScene06Action(next,{type:'send'}))
    }
  }
  for (const event of activityEvents.slice(2)) next = masterScene06Action(next, { type: 'inspect', id: event.id })
  next = masterScene06Action(next, { type: 'compare-times', left: missingHourSources[0], right: missingHourSources[1] })
  for (let i = 0; i < 2; i++) {
    next = masterScene06Action(next, { type: 'draft', index: 0 })
    next = settleActivityReplies(masterScene06Action(next, { type: 'send' }))
  }
  if (!next.masterScene06?.complete) throw new Error('Scene 6 fixture did not complete')
  return next
}
export function sceneAt(number: string, picks: Record<string,string> = {}): GameSave {
  let save = settleScene(beginScene01(newGame(), sceneTime))
  for (let i = 0; i < 80; i++) {
    const node = scene01Nodes[save.prologue!.scene01!.nodeId]
    if (node.kind === 'choice' && node.number === number) return save
    if (number.startsWith('G') && save.prologue!.scene01!.invitation === 'ready') { save = settleScene(scene01Invitation(save, 'join', sceneNow(save))); continue }
    if (node.kind !== 'choice') throw new Error(`No choice at ${node.id}`)
    save = settleScene(sendScene01Choice(save, node.number ? picks[node.number] ?? 'a' : 'continue', 'Alex', true, sceneNow(save)))
  }
  throw new Error('No requested choice')
}
export async function seedScene(page: Page, save: GameSave, options?: { pauseClock?: boolean; release?: boolean }) {
  const start = sceneNow(save)
  // Freeze before navigation. Headroom keeps clock installation latency from overtaking the fixture time.
  await page.clock.install({ time: new Date(options?.pauseClock ? start - 60_000 : start) })
  if(options?.pauseClock)await page.clock.pauseAt(new Date(start + 1000))
  await page.goto(options?.release ? '/' : '/?gameplaytest=1')
  await expect(page.getByRole('button', options?.release ? { name: /NEW GAME/ } : { name: 'Unlock phone', exact: true })).toBeVisible()
  await page.evaluate(async value => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => { const request = indexedDB.open('the-archive-reboot',1); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) })
    await new Promise<void>((resolve,reject) => { const tx = db.transaction('saves','readwrite'); tx.objectStore('saves').put(value,'primary'); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error) })
    db.close()
  }, save)
  await reloadScene(page, options?.release)
}
export async function reloadScene(page: Page, release = false) {
  await page.reload()
  if (release) await page.getByRole('button', { name: /CONTINUE GAME/ }).click()
  const unlock = page.getByRole('button', { name: 'Unlock phone', exact: true })
  if (!release || await unlock.isVisible()) await unlock.click()
}
export async function openSophie(page: Page) {
  await page.getByRole('button', { name: 'Open Messages', exact: true }).first().click()
  await page.getByRole('button', { name: 'Open Sophie conversation', exact: true }).click()
}
export async function sceneReply(page: Page, text: string | RegExp) {
  await page.getByRole('button', { name: text, exact: typeof text === 'string' }).click()
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.clock.runFor(120_000)
}

export function settleSophieConversation(save:GameSave):GameSave {
  while(save.masterScene07?.chat?.pending)save=stepSophie(save,{type:'tick'},save.masterScene07.chat.pending.dueAt)
  return save
}
export function sophieChatReply(save:GameSave,index=0):GameSave {
  const selected=stepSophie(settleSophieConversation(save),{type:'chat-draft',index})
  return settleSophieConversation(stepSophie(selected,{type:'chat-send'}))
}
export function sophieAttachmentReady(save:GameSave):GameSave {
  let s=sophieChatReply(stepSophie(save,{type:'start'}))
  s=stepSophie(s,{type:'answer'})
  for(let clip=0;clip<10;clip++){
    s=stepSophie(s,{type:'clip-ended'})
    s=stepSophie(s,{type:'draft',index:0})
    s=stepSophie(s,{type:'send'})
  }
  return settleSophieConversation(stepSophie(s,{type:'clip-ended'}))
}
export function completeSophieConversation(save:GameSave):GameSave {
  const opened=stepSophie(sophieAttachmentReady(save),{type:'open'})
  return sophieChatReply(sophieChatReply(opened))
}

export async function readPrimarySave(page: Page): Promise<GameSave> {
  await expect.poll(() => page.evaluate(() => !Object.keys(sessionStorage).some(key=>key.startsWith('the-archive-reboot:pending-save:v1'))),
    { message: 'Wait for the primary save to finish writing' }).toBe(true)
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const run = sessionStorage.getItem('gh-qa-run') ?? JSON.parse(localStorage.getItem('greyhaven-google-v14')??'null')?.user?.id
      const request = indexedDB.open(run?'the-archive-reboot:'+run:'the-archive-reboot', 1)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    try {
      return await new Promise<GameSave>((resolve, reject) => {
        const request = db.transaction('saves').objectStore('saves').get('primary')
        request.onsuccess = () => request.result ? resolve(request.result) : reject(new Error('No primary fixture save'))
        request.onerror = () => reject(request.error)
      })
    } finally {
      db.close()
    }
  })
}

/** Follow the installed TRACE workspace to the board from the phone home. */
export async function openTraceHome(page: Page) {
  await page.getByRole('button', { name: 'Open TRACE', exact: true }).click()
  const back = page.getByRole('button', { name: /^(BACK TO TRACE|RETURN TO TIMELINE)$/ })
  for (let i = 0; i < 4 && await back.isVisible(); i++) await back.click()
}

export async function openInvestigationBoard(page: Page) {
  await openTraceHome(page)
  await page.getByRole('button', { name: 'Open Investigation Board', exact: true }).click()
}
