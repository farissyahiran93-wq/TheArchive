import { render,screen } from '@testing-library/react'
import { expect,it,vi } from 'vitest'
import { MasterScene05Conversation } from './MasterScene05Conversation'
const state=vi.hoisted(()=>({save:{deliveredEvents:['TA-V13-CAMPAIGN'],traceCampaign:{flow:'v11'},masterScene05:{conversationRevision:undefined,revision:'trace-first',packageStatus:'installed',archiveStatus:'accepted',beat:10,messages:[{id:'historic05',sender:'unknown',text:'Previously delivered transcript',at:1}],recovered:true,complete:true,read:[],saved:[]},masterScene06:{conversationRevision:undefined,revision:'investigation',beat:10,messages:[{id:'historic06',sender:'unknown',text:'Earlier timeline conversation',at:2}],recovered:true,saved:true,complete:true}},masterScene05Action:vi.fn(),masterScene06Action:vi.fn()}))
vi.mock('../game/store',()=>({useGameStore:Object.assign((selector:(s:typeof state)=>unknown)=>selector(state),{getState:()=>state})}))
vi.mock('./CaseNavigation',()=>({useCaseNavigation:()=>({openArchive:vi.fn()})}))
it('preserves historical delivered lines without reopening TRACE actions on the V13 path',()=>{
 render(<MasterScene05Conversation/>)
 expect(screen.getByText('Previously delivered transcript')).toBeTruthy()
 expect(screen.getByText('Earlier timeline conversation')).toBeTruthy()
 expect(screen.queryByRole('button',{name:/TRACE|ARCHIVE IMPORT/i})).toBeNull()
 expect(screen.queryByText(/TRACE is installed|Open TRACE when/i)).toBeNull()
})
