import { test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { playChapter4 } from './chapter4-playthrough'
import { seedScene } from './scene01-helper'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})

test('completed Chapter 3 save plays all 100 Chapter 4 decisions with text call and persistent reveal', {tag:'@production'},async({page},info)=>{
 test.setTimeout(300000)
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,traceCampaign:{completed:8},player:{name:'Alex',pronouns:'they/them'},
  deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE','TA-CH03-COMPLETE','TA-CH04-ELIGIBLE'],
  unlockedEpisodes:['chapter3','chapter4'],
  masterScene04:{version:1,revision:'v8',traceInstalled:true,opened:false,beat:10,messages:[],status:'accepted',inspected:false,complete:true,preview:false},
  masterScene05:{version:1,campaignV9:true,beat:10,messages:[],packageStatus:'installed',inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true},
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{},completionSeen:true},
  chapter3:{scene:30,turn:10,queue:[],complete:true,lines:[
   {id:'TA-S30-C10-REPLY-4',thread:'unknown-number',sender:'unknown-number',text:"I'm still here.",at:now},
  ]},
 }
 await seedScene(page,save,{release:true})
 await playChapter4(page,info,'home',true)
})
