import { expect,it } from 'vitest'
import { campaignRecoveryAction as act,recoveryLifeInterval,recoveryLivesAt,validateCampaignRecovery } from './campaignRecovery'
import { recoveryMove } from './recoveryPuzzle'
import { newGame,type GameSave } from './types'
const installed=()=>({...newGame(),traceCampaign:{completed:0,flow:'v11'},masterScene04:{traceInstalled:true}} as GameSave)
it('deducts one life exactly once on genuine failure and keeps it through reload',()=>{
 let s=act(installed(),{type:'open',level:1},false,1000)
 const active=s.traceCampaign!.active!
 s={...s,traceCampaign:{...s.traceCampaign!,active:{...active,puzzle:{...active.puzzle,moves:1}}}}
 const [from,to]=recoveryMove(active.puzzle.board,'special-v11')!
 s=act(s,{type:'swap',from,to},false,2000)
 expect(s.traceCampaign!.lives).toEqual({count:4,nextAt:2000+recoveryLifeInterval})
 const saved=JSON.parse(JSON.stringify(s)) as GameSave;validateCampaignRecovery(saved.traceCampaign)
 expect(act(saved,{type:'swap',from,to},false,3000)).toBe(saved)
 expect(act(saved,{type:'retry',level:1},false,3000).traceCampaign!.lives?.count).toBe(4)
})
it('regenerates lives from the saved deadline and limits restoration to authorized playtest',()=>{
 let s={...installed(),traceCampaign:{completed:0,flow:'v11',lives:{count:0,nextAt:10000}}} as GameSave
 expect(act(s,{type:'open',level:1},false,9999)).toBe(s)
 expect(act(s,{type:'restore-lives'},false,9999)).toBe(s)
 expect(act(s,{type:'restore-lives'},true,9999).traceCampaign!.lives).toEqual({count:5})
 s=act(s,{type:'open',level:1},false,10000)
 expect(s.traceCampaign!.lives).toEqual({count:1,nextAt:10000+recoveryLifeInterval})
 expect(recoveryLivesAt(s.traceCampaign!.lives,10000+4*recoveryLifeInterval)).toEqual({count:5})
})
it('does not deduct for invalid moves, victories or technical restarts',()=>{
 let s=act(installed(),{type:'open',level:1},false,1000)
 expect(act(s,{type:'swap',from:5,to:6},false,1001)).toBe(s)
 const won=act(s,{type:'test-win'},true,1100)
 expect(won.traceCampaign!.lives?.count).toBe(5)
 const active=s.traceCampaign!.active!
 s={...s,traceCampaign:{...s.traceCampaign!,active:{...active,puzzle:{...active.puzzle,technicalRecovery:true}}}}
 expect(act(s,{type:'technical-restart'},false,1200).traceCampaign!.lives?.count).toBe(5)
})
