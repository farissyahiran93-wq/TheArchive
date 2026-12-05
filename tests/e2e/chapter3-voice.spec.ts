import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { readPrimarySave, reloadScene, seedScene } from './scene01-helper'

for(const width of [360,390]) test(`Chapter 3 call survives reload and fits a ${width}px phone`,{tag:'@production'},async({page})=>{
 test.setTimeout(90_000)
 await page.setViewportSize({width,height:width===360?800:844})
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,player:{name:'Alex',pronouns:'they/them'},traceCampaign:{completed:8},deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE'],
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{}},
  chapter3:{scene:21,turn:9,complete:false,voiceRevision:true,voicePolish:true,queue:[],lines:[{id:'TA-S21-C9-NEXT-0',thread:'sophie',sender:'sophie',text:'Can I call you?',at:now}]}}
 await seedScene(page,save,{release:true})
 const open=async()=>{await page.getByRole('button',{name:'Open Messages',exact:true}).first().click();await page.getByRole('button',{name:'Open Sophie Mercer conversation'}).click()}
 await open()
 await page.getByRole('button',{name:'Open call'}).tap()
 await expect(page.getByRole('button',{name:'Answer'})).toBeVisible()
 await expect(page.getByRole('button',{name:'Decline'})).toBeVisible()
 expect(await page.locator('.device').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
 await page.getByRole('button',{name:'Decline'}).tap()
 await expect(page.getByText(/Declined call/)).toBeVisible()
 expect((await readPrimarySave(page)).chapter3?.voiceCalls?.sophie?.outcome).toBe('declined')
 await reloadScene(page,true);await open()
 await expect(page.getByText(/Declined call/)).toBeVisible()
 await expect(page.getByLabel('Sophie Mercer recording')).toBeVisible()
 const voice=page.getByLabel('Sophie Mercer recording')
 await voice.evaluate(async (el:HTMLMediaElement)=>{await el.play();el.pause();el.currentTime=0})
 await expect(page.getByText('View transcript')).toBeVisible()
 await page.getByRole('button',{name:'Go home'}).click()
 await page.getByRole('button',{name:'Open Calls'}).first().tap()
 await expect(page.getByText('Declined incoming call · Chapter 3 · Scene 21')).toBeVisible()
 await page.getByText('Recording',{exact:true}).tap()
 await expect(page.getByLabel('Sophie Mercer recording')).toBeVisible()
 await page.getByRole('button',{name:'Open Sophie Mercer conversation'}).tap()
 await expect(page.getByRole('region',{name:'Sophie Mercer conversation'})).toBeVisible()
})
test('answered call survives interruption without restarting audio',{tag:'@production'},async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,player:{name:'Alex',pronouns:'they/them'},traceCampaign:{completed:8},deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE'],
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{}},
  chapter3:{scene:21,turn:9,complete:false,voiceRevision:true,voicePolish:true,queue:[],lines:[{id:'TA-S21-C9-NEXT-0',thread:'sophie',sender:'sophie',text:'Can I call you?',at:now}]}}
 await seedScene(page,save,{release:true})
 const open=async()=>{await page.getByRole('button',{name:'Open Messages',exact:true}).first().click();await page.getByRole('button',{name:'Open Sophie Mercer conversation'}).click()}
 await open()
 await page.getByRole('button',{name:'Open call'}).tap()
 await page.getByRole('button',{name:'Answer'}).tap()
 await expect(page.getByRole('button',{name:'End call'})).toBeVisible()
 expect((await readPrimarySave(page)).chapter3?.voiceCalls?.sophie?.outcome).toBe('answered')
 await reloadScene(page,true);await open()
 await expect(page.getByText(/Call history · Answered/)).toBeVisible()
 const voice=page.getByLabel('Sophie Mercer recording')
 await expect(voice).toBeVisible()
 expect(await voice.evaluate((el:HTMLMediaElement)=>el.paused)).toBe(true)
})
test('all five voice files load audio metadata',{tag:'@production'},async({page})=>{
 await page.goto('/')
 const files=['ch03_s21_sophie_call.mp3','ch03_s22_eli_voice_message.mp3','ch03_s25_nora_call.mp3','ch03_s29_detective_hayes_call.mp3','ch03_s30_daniel_old_voicemail.mp3']
 for(const file of files){
  const duration=await page.evaluate(async name=>await new Promise<number>((resolve,reject)=>{
   const audio=new Audio('/media/audio/chapter3/'+name)
   const timer=setTimeout(()=>reject(new Error('Audio metadata timed out: '+name)),10000)
   audio.onloadedmetadata=()=>{clearTimeout(timer);resolve(audio.duration)}
   audio.onerror=()=>{clearTimeout(timer);reject(new Error('Cannot load audio: '+name))}
   audio.load()
  }),file)
  expect(duration).toBeGreaterThan(0)
 }
})
