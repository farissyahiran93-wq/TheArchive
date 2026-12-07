import { expect, it } from 'vitest'
import { campaignRecoveryAction as act, starterBoosters, validateCampaignRecovery } from './campaignRecovery'
import { newGame, type GameSave } from './types'
import type { RecoveryBoost } from './recoveryPuzzle'

it.each<RecoveryBoost>([{kind:'hammer',cell:0},{kind:'charge',cell:0},{kind:'shuffle'},{kind:'moves'},{kind:'freeSwap',from:0,to:1}])('commits the $kind effect and inventory together',boost=>{
 const save={...newGame(),traceCampaign:{flow:'v11',completed:0},masterScene04:{traceInstalled:true}} as GameSave
 const opened=act(save,{type:'open',level:1})
 const expected=opened.traceCampaign!.active!.puzzle
 const action={type:'boost' as const,boost,expected}
 const next=act(opened,action)
 expect(next.traceCampaign!.boosters?.[boost.kind]).toBe(starterBoosters[boost.kind]-1)
 expect(next.traceCampaign!.active!.puzzle.moves).toBe(expected.moves+(boost.kind==='moves'?5:0))
 expect(act(next,action)).toBe(next)
 validateCampaignRecovery(JSON.parse(JSON.stringify(next.traceCampaign)))
})
