import { devices, expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { seedScene, reloadScene, readPrimarySave } from './scene01-helper'
import { playChapter2 } from './chapter2-playthrough'

function checkpoint():GameSave {
  const save=beginScene01({...newGame(),masterOpening:true},Date.now(),undefined,false)
  const opening=save.prologue!.scene01!
  return {...save,deliveredEvents:['TA-CH01-COMPLETE','TA-S11-COMPLETE','TA-S12-COMPLETE','TA-S13-COMPLETE'],
    chapter2Warning:{turn:10,sent:Array(10).fill(2),queue:[]},
    chapter2Discussion:{group:{turn:10,sent:Array(10).fill(2),queue:[]},lucas:{turn:10,sent:Array(10).fill(2),queue:[]}},
    prologue:{...save.prologue!,scene01:{...opening,introduced:true,complete:true,queue:[],invitation:'joined',
      groupScript:'ch01_sc02_uninvited_guest',groupComplete:true,nodeId:'TA-S03-COMPLETE',lucasLeftGroup:true,
      groupMembers:{sophie:true,maya:true,ana:true,noah:true,eli:true,lucas:false,daniel:true}}},
    masterScene04:{version:1,revision:'v5',opened:false,beat:10,messages:[],status:'accepted',inspected:true,complete:true,preview:false,traceInstalled:true},
    masterScene05:{version:1,beat:10,messages:[],packageStatus:'installed',inspected:true,risksRead:true,
      opened:true,selected:true,recovered:true,read:[],saved:[],complete:false},
    masterScene10:{version:1,phase:'complete',warning:true,beat:0,lines:[],investigationRevision:'public-index',
      query:'GH-DSC-03-A',searched:true,matched:true,metadata:false,limitations:false,compared:false,saved:false},
  }
}

test('transfers the earlier fragment by hand and compares the readable region in TRACE', { tag: '@production' },async({page})=>{
  const save=checkpoint()
  save.chapter2Recovery={scene:14,turn:1,sent:[0],history:[],lines:[{id:'TA-S14-LINE-1',sender:'unknown',text:'Look at this.',at:Date.now()}],
    queue:[],opened:false,transferred:false,compared:false,fragments:[],recovered:false}
  await seedScene(page,save,{release:true})
  await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
  await page.getByRole('button',{name:'Open Unknown conversation',exact:true}).click()
  await expect(page.getByRole('button',{name:'Transfer to TRACE'})).toHaveCount(0)
  await page.getByRole('button',{name:'Open attachment'}).click()
  await page.getByRole('button',{name:'Transfer to TRACE'}).click()
  await expect(page.getByRole('region',{name:'Unknown conversation'})).toBeVisible()
  for(const reply of ["Another copy of Daniel's contacts?", 'What should I look for?']){
    await page.getByRole('button',{name:reply,exact:true}).click()
    await page.getByRole('button',{name:'Send',exact:true}).click()
    await page.clock.runFor(18_000)
  }
  await page.getByRole('button',{name:'Go home'}).click()
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  for(const label of ['Contact 006','No matching player entry','Contact 008']){
    await page.getByRole('button',{name:label,exact:true}).click()
  }
  await page.getByRole('button',{name:'Record discrepancy'}).click()
  await expect(page.getByText('Starred entry discrepancy saved.')).toBeVisible()
})

test.describe('desktop TRACE finale',()=>{
  test('reopens a completed final conversation and locates the locked revision', { tag: '@production' },async({browser})=>{
    const context=await browser.newContext({...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:'+String(process.env.PLAYWRIGHT_PORT??4174)})
    const page=await context.newPage()
    const save=checkpoint()
    save.deliveredEvents.push('TA-S14-COMPLETE','TA-S15-COMPLETE','TA-S16-COMPLETE','TA-S17-COMPLETE','TA-S18-COMPLETE','TA-S19-COMPLETE')
    save.chapter2Recovery={scene:15,turn:10,sent:Array(10).fill(0),history:Array(10).fill(0),lines:[],queue:[],
      opened:true,transferred:true,compared:true,fragments:[0,1,2],recovered:true}
    save.chapter2Finale={scene:20,recordOrder:[2,0,1],recordMatched:true,audioAligned:[1,2,0],audioRead:true,
      audioSeconds:6,disclosures:{},draftEvidence:{},sessions:{
        group:{turn:5,sent:[0,2,0,0,0],messages:[],queue:[],complete:true},
        final:{turn:5,sent:[0,0,0,0,0],messages:[],queue:[],complete:true},
      }}
    await seedScene(page,save,{release:true})
    await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
    await expect(page.getByRole('progressbar',{name:'Dashboard archive recovery'})).toHaveAttribute('aria-valuenow','40')
    await page.getByRole('button',{name:'Open revision reference'}).click()
    await expect(page.getByRole('dialog',{name:'Chapter 2 complete'})).toBeVisible()
    await expect(page.getByRole('button',{name:'Continue to Chapter 3',exact:true})).toBeVisible()
    await page.getByRole('button',{name:'Return to phone',exact:true}).click()
    await reloadScene(page,true)
    await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
    await expect(page.getByText('ACCESS LOCKED',{exact:true})).toBeVisible()
    await context.close()
  })
})

test('plays Recovered Audio 003 at 40% and restores the media cursor after reload', { tag: '@production' },async({page})=>{
  const save=checkpoint()
  save.deliveredEvents.push('TA-S14-COMPLETE','TA-S15-COMPLETE','TA-S16-COMPLETE','TA-S17-COMPLETE','TA-S18-COMPLETE')
  save.chapter2Recovery={scene:15,turn:10,sent:Array(10).fill(0),history:Array(10).fill(0),lines:[],queue:[],
    opened:true,transferred:true,compared:true,fragments:[0,1,2],recovered:true}
  save.chapter2Finale={scene:19,recordOrder:[2,0,1],recordMatched:true,audioAligned:[],audioSeconds:0,
    disclosures:{},draftEvidence:{},sessions:{audio:{turn:2,sent:[0,0],messages:[],queue:[]}}}
  await seedScene(page,save,{release:true})
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  await expect(page.getByRole('progressbar',{name:'Dashboard archive recovery'})).toHaveAttribute('aria-valuenow','30')
  await page.getByRole('button',{name:'Open Audio module'}).click()
  for(const label of [/Opening static/,/Second voice and damaged/,/End marker/])await page.getByRole('button',{name:label}).click()
  await page.getByRole('button',{name:'Reconstruct audio fragment'}).click()
  await page.clock.runFor(8000)
  await expect(page.getByText('Recovery: 40%')).toBeVisible()
  const position=page.getByRole('slider',{name:'Playback position'})
  const player=page.locator('audio[src*="recovered_audio_003"]')
  await expect(page.getByText('Partially Recovered',{exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Play recording'}).click()
  await expect(page.getByRole('button',{name:'Pause recording'})).toBeVisible()
  await expect.poll(()=>player.evaluate(audio=>(audio as HTMLAudioElement).currentTime)).toBeGreaterThan(0)
  await page.getByRole('button',{name:'Pause recording'}).click()
  const duration=await player.evaluate(audio=>(audio as HTMLAudioElement).duration)
  expect(duration).toBeCloseTo(15,0)
  await player.evaluate(audio=>{(audio as HTMLAudioElement).currentTime=8})
  await expect(page.locator('.trace-audio-caption')).toContainText('[AUDIO SEGMENT UNRECOVERABLE]')
  await player.evaluate(audio=>{(audio as HTMLAudioElement).currentTime=10.5})
  await expect(page.locator('.trace-audio-caption')).toContainText("Daniel wasn't supposed to see it.")
  await position.focus()
  await position.press('End')
  await expect(page.locator('.trace-audio-caption')).toContainText('[RECORDING INTERRUPTED]')
  await reloadScene(page,true)
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  await expect.poll(async()=>Number(await position.inputValue())).toBeCloseTo(duration,1)
  await expect(page.getByRole('button',{name:'Play recording'})).toBeVisible()
  await page.getByRole('button',{name:'Replay from start'}).click()
  await expect(page.getByRole('button',{name:'Pause recording'})).toBeVisible()
  await expect.poll(()=>player.evaluate(audio=>(audio as HTMLAudioElement).currentTime)).toBeLessThan(3)
  await page.getByRole('button',{name:'Pause recording'}).click()
  expect((await readPrimarySave(page)).evidence['TA-S19-RECOVERED-AUDIO']).toBeDefined()
  await page.getByRole('button',{name:'BACK TO TRACE'}).click()
  await page.getByRole('button',{name:'Open Investigation Board'}).click()
  await expect(page.getByRole('button',{name:'Select evidence: Recovered Audio 003',exact:true})).toBeVisible()
})

test('plays all 100 decisions from the Chapter 1 completion receipt to Chapter 3 eligibility', { tag: '@production' },async({page})=>{
  test.setTimeout(480_000)
  const save=checkpoint()
  save.deliveredEvents=['TA-S10-COMPLETE','TA-CH01-COMPLETE','TA-CH02-UNLOCKED']
  delete save.chapter2Warning
  delete save.chapter2Discussion
  completeChapter1History(save)
  await seedScene(page,save,{release:true})
  await playChapter2(page)
})

function completeChapter1History(save:GameSave){
  save.masterScene07={version:1,phase:'complete',clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,
    star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareReviewed:false,shareSent:false,shareDeclined:true}
  save.masterScene08={version:1,beat:10,messages:[],received:true,opened:true,inspected:[],imported:false,
    analysis:false,compared:false,reviewed:false,saved:false,complete:true}
}

test('resumes an existing Scene 13 save through interrupted TRACE and conversations', { tag: '@production' },async({page})=>{
  test.setTimeout(480_000)
  const save=checkpoint()
  completeChapter1History(save)
  const backup={id:'TA-S13-BACKUP-REQUEST',source:'Lucas · private chat capture',collectedAt:Date.now(),verified:false}
  save.evidence[backup.id]=backup
  const existing={id:'TA-S13-OPEN-1',sender:'lucas' as const,text:'Hey.',at:Date.now(),delivery:'delivered' as const}
  save.messages.push(existing)
  await seedScene(page,save,{release:true})
  await playChapter2(page,2,{fromScene14:true,interrupt:true})
  const result=await readPrimarySave(page)
  expect(result.evidence[backup.id]).toEqual(backup)
  expect(result.messages.filter(message=>message.id===existing.id)).toEqual([existing])
  expect(result.unlockedEpisodes).toContain('chapter3')
})

test('Supplied Chapter 2 photos open from their group and private chat messages', { tag: '@production' },async({page})=>{
  const save=checkpoint()
  save.deliveredEvents.push('TA-S14-COMPLETE','TA-S15-COMPLETE')
  save.chapter2Recovery={scene:15,turn:10,sent:Array(10).fill(0),history:Array(10).fill(0),lines:[],queue:[],
    opened:true,transferred:true,compared:true,fragments:[0,1,2],recovered:true}
  const time=Date.now()
  save.prologue!.scene01!.groupMessages.push({id:'TA-S12-OPEN-3',sender:'noah',
    text:'I have officially lost the ability to make decent coffee.',at:time})
  save.chapter2Finale={scene:16,recordOrder:[],audioAligned:[],audioSeconds:0,disclosures:{},draftEvidence:{},sessions:{
    ana:{turn:0,sent:[],queue:[],messages:[{id:'TA-S16-ana-NPC-3',sender:'ana',
      text:'I found one earlier.',at:time}]},
    noah:{turn:0,sent:[],queue:[],messages:[{id:'TA-S16-noah-NPC-2',sender:'noah',
      text:'Is this an acceptable dinner or have I officially given up?',at:time}]},
  }}
  await seedScene(page,save,{release:true})
  await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
  for(const [thread,sender,photo] of [
    ['Open Same Old Chaos group conversation','Noah','Spilled homemade coffee on a kitchen counter'],
    ['Open noah private conversation','Noah','Takeaway burger, fries, onion rings and a drink'],
    ['Open ana private conversation','Ana','Old photograph of two people at a campus creative festival'],
  ]){
    await page.getByRole('button',{name:thread,exact:true}).click()
    const attachment=page.getByRole('button',{name:"Open "+sender+"'s photo: "+photo,exact:true})
    await expect(attachment.locator('img')).toBeVisible()
    await expect.poll(()=>attachment.locator('img').evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0)
    await attachment.click()
    await expect(page.getByRole('dialog',{name:'Photo viewer'})).toBeVisible()
    await page.getByRole('button',{name:'Close photo'}).click()
    await page.getByRole('button',{name:'Back to inbox'}).click()
  }
})

test('migrates completed V8 TRACE checkpoints without replaying chat or changing its date', { tag: '@production' },async({page})=>{
  const save=checkpoint()
  const scene=save.prologue!.scene01!
  scene.openingV8=true
  save.storyDate={start:'2026-12-01',timeZone:'Asia/Kuala_Lumpur'}
  save.deliveredEvents.push('TA-S14-COMPLETE','TA-S15-COMPLETE','TA-S16-COMPLETE','TA-S17-COMPLETE','TA-S18-COMPLETE')
  save.chapter2Recovery={scene:15,turn:10,sent:Array(10).fill(0),history:Array(10).fill(0),lines:[],queue:[],
    opened:true,transferred:true,compared:true,fragments:[0,1,2],recovered:true}
  save.chapter2Finale={scene:19,recordOrder:[2,0,1],recordMatched:true,audioAligned:[1,2,0],audioSeconds:6,audioRead:false,
    disclosures:{},draftEvidence:{},sessions:{audio:{turn:2,sent:[0,0],messages:[],queue:[]}}}
  await seedScene(page,save,{release:true})
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  await expect(page.getByRole('progressbar',{name:'Dashboard archive recovery'})).toHaveAttribute('aria-valuenow','40')
  await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  expect((await readPrimarySave(page)).chapter2Finale?.sessions.audio?.sent).toEqual([0,0])
  await reloadScene(page,true)
  const migrated=await readPrimarySave(page)
  expect(migrated.storyDate).toEqual(save.storyDate)
  expect(migrated.traceCampaign?.completed).toBe(8)
  expect(migrated.chapter2Finale?.audioSeconds).toBe(6)
  expect(migrated.evidence['TA-S19-RECOVERED-AUDIO']).toBeDefined()
})
