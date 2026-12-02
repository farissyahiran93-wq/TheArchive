import { test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { seedScene } from './scene01-helper'
import { playChapter3 } from './chapter3-playthrough'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test('Chapter 3 plays from the Chapter 2 ending through all 100 decisions', { tag: '@production' },async({page},info)=>{
 test.setTimeout(240000)
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,traceCampaign:{completed:8},player:{name:'Alex',pronouns:'they/them'},
  deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE','TA-S20-COMPLETE'],
  masterScene04:{version:1,revision:'v8',traceInstalled:true,opened:false,beat:10,messages:[],status:'accepted',inspected:false,complete:true,preview:false},
  masterScene05:{version:1,campaignV9:true,beat:10,messages:[],packageStatus:'installed',inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true},
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{}},
 }
 await seedScene(page,save,{release:true})
 await playChapter3(page,info)
})
