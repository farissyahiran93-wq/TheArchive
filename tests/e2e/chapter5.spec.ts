import { test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { playChapter5 } from './chapter5-playthrough'
import { seedScene } from './scene01-helper'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test('Chapter 5 plays all 100 decisions from a completed V10 save without new media',{tag:'@production'},async({page},info)=>{
 test.setTimeout(360000)
 const now=Date.now()
 const save:GameSave={...beginScene01({...newGame(),masterOpening:true},now),player:{name:'Alex',pronouns:'they/them'},traceCampaign:{completed:8},
  deliveredEvents:['TA-CH03-COMPLETE','TA-CH04-COMPLETE','TA-CH05-ELIGIBLE','TA-S37-IDENTITY','TA-S39-RECOVERY'],
  unlockedEpisodes:['chapter4','chapter5'],
  chapter3:{scene:30,turn:10,complete:true,queue:[],lines:[]},
  chapter4:{scene:40,turn:10,complete:true,queue:[],lines:[]},
 }
 await seedScene(page,save,{release:true})
 await playChapter5(page,info)
})
