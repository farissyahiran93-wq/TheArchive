import { expect,it } from 'vitest'
import { cipherAliasReceipt,cipherName } from './cipherIdentity'
import { masterScene05Action } from './masterScene05'
import { masterScene06Action } from './masterScene06'
import { masterScene04Action } from './masterScene04'
import { advanceMasterContinuations } from './masterContinuations'
import { beginScene01 } from './scene01'
import { normalizeSave } from './engine'
import { newGame,type GameSave } from './types'

it('derives the contact name for old and new saves without replay or new contacts',()=>{
 const save=newGame()
 expect(cipherName(save)).toBe('Unknown Sender')
 expect(cipherName({...save,chapter3:{scene:30,turn:10,lines:[],queue:[],complete:true}})).toBe('Cipher')
 expect(cipherName({...save,deliveredEvents:[cipherAliasReceipt]})).toBe('Cipher')
 expect(cipherName({...save,deliveredEvents:[cipherAliasReceipt,'TA-S37-IDENTITY']})).toBe('Adrian Ellis')
})

it.each([0,1,2])('delivers the alias and starts conversation recovery on TRACE response %i',choice=>{
 let s:GameSave={...beginScene01({...newGame(),masterOpening:true},100),traceCampaign:{completed:0},
   masterScene04:{version:1,revision:'v10',opened:true,beat:0,status:'conversation',messages:[],inspected:false,complete:false,preview:false}}
 const settle=()=>{
  while(s.masterScene04?.pending)s=masterScene04Action(s,{type:'tick'},s.masterScene04.pending.dueAt)
 }
 for(let i=0;i<2;i++){
  s=masterScene04Action(masterScene04Action(s,{type:'draft',index:choice}),{type:'send'})
  settle()
  expect(cipherName(s)).toBe('Unknown Sender')
 }
 expect(cipherName(s)).toBe('Unknown Sender')
 s=masterScene04Action(masterScene04Action(s,{type:'draft',index:choice}),{type:'send'})
 expect(cipherName(s)).toBe('Unknown Sender')
 settle()
 expect(cipherName(normalizeSave(s))).toBe('Cipher')
 for(let i=3;i<10;i++){
  s=masterScene04Action(masterScene04Action(s,{type:'draft',index:choice}),{type:'send'})
  settle()
 }
 expect(s.masterScene04?.messages.filter(m=>m.sender==='player')).toHaveLength(10)
 expect(s.masterScene04?.traceInstalled).toBe(choice===0)
 let bridge=advanceMasterContinuations(s,100)
 expect(bridge.traceCampaign?.completed).toBe(2)
 expect(bridge.masterScene05?.campaignV9).toBe(true)
 expect(bridge.deliveredEvents.filter(id=>id===cipherAliasReceipt)).toHaveLength(1)
 const drainFive=()=>{
  while(bridge.masterScene05?.pending)
   bridge=masterScene05Action(bridge,{type:'tick'},bridge.masterScene05.pending.dueAt)
 }
 drainFive()
 bridge=masterScene05Action(bridge,{type:'tick'})
 drainFive()
 for(let i=0;i<10;i++){
  bridge=masterScene05Action(masterScene05Action(bridge,{type:'draft',index:choice}),{type:'send'})
  drainFive()
 }
 expect(bridge.masterScene05?.complete).toBe(true)
 bridge=advanceMasterContinuations(bridge)
 expect(bridge.traceCampaign?.completed).toBe(4)
 const drainSix=()=>{
  while(bridge.masterScene06?.pending)
   bridge=masterScene06Action(bridge,{type:'tick'},bridge.masterScene06.pending.dueAt)
 }
 drainSix()
 for(let i=0;i<10;i++){
  bridge=masterScene06Action(masterScene06Action(bridge,{type:'draft',index:choice}),{type:'send'})
  drainSix()
 }
 expect(bridge.masterScene06?.complete).toBe(true)
 expect(bridge.masterScene05?.messages.filter(m=>m.sender==='player')).toHaveLength(10)
 expect(bridge.masterScene06?.messages.filter(m=>m.sender==='player')).toHaveLength(10)
})
