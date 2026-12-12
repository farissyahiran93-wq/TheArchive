import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { MasterScene10 } from './MasterScene10'
const mocks=vi.hoisted(()=>{
 let done:()=>void=()=>{}
 const state={save:{deliveredEvents:['TA-V13-CAMPAIGN'],masterScene10:{phase:'complete',media:{}}},masterScene10Action:vi.fn(),recoveryRequired:false}
 return {state,store:Object.assign((selector:(s:typeof state)=>unknown)=>selector(state),{getState:()=>state}),flush:vi.fn(()=>new Promise<void>(resolve=>{done=resolve})),finish:()=>done()}
})
vi.mock('../game/store',()=>({useGameStore:mocks.store,flushGameWrites:mocks.flush}))
it('waits for saving before showing the episode library',async()=>{
 const home=vi.fn();render(<MasterScene10 onClose={home}/> )
 expect(screen.getByRole('status').textContent).toContain('Saving')
 expect((screen.getByRole('button',{name:'RETURN TO EPISODE LIBRARY'}) as HTMLButtonElement).disabled).toBe(true)
 mocks.finish()
 await waitFor(()=>expect(screen.getByRole('status').textContent).toContain('saved'))
 fireEvent.click(screen.getByRole('button',{name:'RETURN TO EPISODE LIBRARY'}))
 expect(screen.getByRole('region',{name:'Episode Library'})).toBeTruthy()
 fireEvent.click(screen.getByRole('button',{name:'RETURN HOME'}))
 expect(home).toHaveBeenCalledOnce()
})
