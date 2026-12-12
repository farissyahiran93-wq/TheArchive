import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Chapter2ActComposer, Chapter2ActLines } from './Chapter2ActChat'
const mock=vi.hoisted(()=>{
 const session={turn:2,sent:[0,0],messages:[{id:'a',sender:'unknown',text:"I've found part of a recording in Daniel's shared material. I can't identify the speakers.",at:1}],queue:[]}
 let finish:()=>void=()=>{}
 const flush=vi.fn(()=>new Promise<void>(resolve=>{finish=resolve}))
 const state={save:{deliveredEvents:['TA-V13-CAMPAIGN','TA-V13-S19-AUDIO-DELIVERED'],traceCampaign:{flow:'v11',completed:0},chapter2Finale:{sessions:{audio:session,final:{...session,messages:[] as typeof session.messages}},revision:false,endingSeen:false,disclosures:{},draftEvidence:{}}},chapter2FinaleAction:vi.fn((action:{type:string})=>{if(action.type==='close-ending')state.save.chapter2Finale.endingSeen=true}),recoveryRequired:false}
 return {state,flush,finish:()=>finish(),store:Object.assign((selector:(s:typeof state)=>unknown)=>selector(state),{getState:()=>state})}
})
vi.mock('../game/store',()=>({useGameStore:mock.store,flushGameWrites:mock.flush}))
vi.mock('../game/chapter2Finale',()=>({activeAct:()=> 'audio',finaleOptions:()=>[],shareableFinaleEvidence:()=>[]}))
vi.mock('./RecoveredAudioPlayer',()=>({RecoveredAudioPlayer:()=> <div>Audio player</div>}))
vi.mock('./Episode2DocumentViewer',()=>({Episode2DocumentViewer:({onClose}:{onClose:()=>void})=><div role="dialog" aria-label="Revision reference"><button onClick={onClose}>Close reference</button></div>}))
afterEach(()=>cleanup())
it('shows the delivered audio in Cipher chat and no evidence-sharing control',()=>{
 render(<><Chapter2ActLines contact="unknown"/><Chapter2ActComposer thread="audio"/></>)
 expect(screen.getByText('Audio player')).toBeTruthy()
 expect(screen.queryByText('Share evidence')).toBeNull()
})

it('waits for the Episode 02 save before closing the ending',async()=>{
 mock.state.save.chapter2Finale.revision=true
 render(<Chapter2ActComposer thread="final"/>)
 fireEvent.click(screen.getByRole('button',{name:'Return to conversation'}))
 expect(screen.getByRole('status').textContent).toContain('Saving')
 mock.finish()
 await waitFor(()=>expect(screen.queryByRole('dialog',{name:'Episode 2 complete'})).toBeNull())
})

it('opens the delivered revision reference from Cipher chat',()=>{
 mock.state.save.deliveredEvents.push('TA-V13-S20-REFERENCE-DELIVERED')
 mock.state.save.chapter2Finale.sessions.final.messages.push({id:'b',sender:'unknown',text:'I found a reference to an earlier revision among the records Daniel shared. I cannot verify the source yet.',at:2})
 render(<Chapter2ActLines contact="unknown"/>)
 fireEvent.click(screen.getByRole('button',{name:'Open revision reference'}))
 expect(screen.getByRole('dialog',{name:'Revision reference'})).toBeTruthy()
 fireEvent.click(screen.getByRole('button',{name:'Close reference'}))
 expect(screen.queryByRole('dialog',{name:'Revision reference'})).toBeNull()
})
