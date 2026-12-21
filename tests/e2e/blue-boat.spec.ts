import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { readPrimarySave, reloadScene, sceneTime, seedScene } from './scene01-helper'

for(const fallback of [false,true])test('Blue Boat to the morning after · '+(fallback?'missing audio':'four MP3s'),{tag:'@production'},async({page},info)=>{
  test.setTimeout(150000)
  await page.setViewportSize({width:fallback?320:390,height:fallback?720:844})
  const save:GameSave={
    ...beginScene01({...newGame(),masterOpening:true},sceneTime),
    player:{name:'Alex',pronouns:'they/them'},traceCampaign:{flow:'v11',completed:0},
    deliveredEvents:['TA-V13-CAMPAIGN','TA-V13-EP04-PRIVATE-START','TA-CH03-COMPLETE','TA-S39-COMPLETE'],
    chapter3:{scene:30,turn:10,narrativeV13:true,queue:[],complete:true,lines:[]},
    chapter4:{scene:40,turn:0,narrativeV13:true,episode4Polished:true,blueBoat:true,queue:[],complete:false,lines:[
      {id:'TA-S39-C10-REPLY-1',thread:'unknown-number',sender:'unknown-number',text:'Would you like to hear his voice?',at:sceneTime},
    ]},
  }
  if(fallback)await page.route('**/ch04_s40_*.mp3',route=>route.abort())
  await seedScene(page,save,{release:true,pauseClock:true})
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  const advance=async(ms:number)=>{await page.clock.runFor(ms)}
  const reply=async(index:number)=>test.step('Select and send '+('ABC'[index]),async()=>{
    const option=page.locator('.scene01-options button').nth(index)
    const send=button('Send')
    await expect(option).toBeVisible()
    await expect(send).toBeDisabled()
    await option.click()
    await expect(option).toHaveAttribute('aria-pressed','true')
    await expect(send).toBeVisible()
    await expect(send).toBeEnabled()
    await send.click()
  })
  await button('Open Messages').first().click()
  await button('Open Unknown Number conversation').click()
  await button('Message Sophie').click()
  await reply(1)
  await advance(70000)
  await button('Incoming call · Unknown Number').click()
  await button('Answer').click()
  const log=page.getByRole('log',{name:'Call subtitles'})
  for(const [i,text] of ["Please, just tell me she's safe.",'She still remembers that?',"Don't believe—","That's enough."].entries()){
    if(fallback){
      if(i===2){
        expect((await readPrimarySave(page)).chapter4?.danielClip).toBe(3)
        await reloadScene(page,true)
        await button('Open Messages').first().click()
        await button('Open Unknown Number conversation').click()
        await expect(log.getByText('The Blue Boat.',{exact:true})).toHaveCount(1)
      }
      await expect(log).toContainText(text)
      await button('Continue').click()
    }else{
      const audio=page.getByLabel(i===3?'Unknown voice recording':'Daniel voice recording '+(i+1),{exact:true})
      await expect.poll(()=>audio.evaluate((el:HTMLAudioElement)=>el.currentTime),{timeout:15000}).toBeGreaterThan(0)
      await expect(button('Send')).toHaveCount(0)
      await expect(log).toContainText(text,{timeout:15000})
      await expect(audio).toHaveCount(0,{timeout:15000})
    }
    if(i<2){
      await expect(page.locator('.scene01-options button')).toHaveCount(3)
      if(i===0){
        await expect(log).not.toContainText('The Blue Boat.')
        await expect(log.getByText(text)).toBeInViewport({ratio:0.95})
        await expect(button('Send')).toBeInViewport({ratio:0.95})
        await expect(page.locator('.scene01-options button').last()).toBeInViewport({ratio:0.95})
        await page.screenshot({path:info.outputPath('call-options.png')})
      }
      if(i===1){
        await expect(log).toContainText('[A small, unexpected laugh.]')
        await expect(log).toContainText('The Blue Boat.')
      }
      await reply(i)
    }
  }
  await expect(page.getByText('CALL ENDED',{exact:true})).toBeVisible()
  await advance(2999)
  await expect(page.getByLabel('Incoming notification')).toHaveCount(0)
  await advance(1)
  await button('Message Sophie').click()
  await advance(10000)
  await reply(2)
  const delay=async()=>{
    const next=(await readPrimarySave(page)).chapter4!.queue[0].dueAt
    await advance(next-await page.evaluate(()=>Date.now()))
  }
  await delay()
  await expect(page.getByText('He laughed?',{exact:true})).toBeVisible()
  const typing=page.getByRole('status',{name:/Sophie.*is typing/})
  await expect(typing).toBeVisible()
  await advance(1600)
  await expect(typing).toHaveCount(0)
  await advance(3999)
  await expect(page.getByText("That's my brother.",{exact:true})).toHaveCount(0)
  await advance(1)
  await expect(page.getByText("That's my brother.",{exact:true})).toBeVisible()
  await advance(1300)
  await expect(page.getByText("He's alive.",{exact:true})).toBeVisible()
  const last=page.getByText('I get to be his little sister again.',{exact:true})
  await advance(4999)
  await expect(last).toHaveCount(0)
  await advance(1)
  await expect(last).toBeVisible()
  await page.screenshot({path:info.outputPath('sophie.png')})
  await advance(4500)
  await button('Continue to Episode 05').click()
  await advance(45000)
  await button('Open Same Old Chaos conversation').click()
  await expect(page.getByText('There was a call last night.')).toBeVisible()
  await reply(0)
  await advance(45000)
  await button('Back to inbox').click()
  await button('Open Sophie Mercer conversation').click()
  await expect(page.getByText('Did he sound scared?')).toBeVisible()
  await reply(1)
  await advance(30000)
  await button('Back to inbox').click()
  await button('Open Detective Rachel Hayes conversation').click()
  await expect(page.locator('.scene01-options button')).toHaveCount(1)
  await reply(0)
  await expect(page.locator('.scene01-options button')).toHaveCount(3)
  await reply(2)
  await advance(30000)
  await expect(page.getByText(/We're checking where the call came from/)).toBeVisible()
})
