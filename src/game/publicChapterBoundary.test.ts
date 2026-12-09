import { afterEach, expect, it, vi } from 'vitest'
import { missionLimit, v11RecoveryPercent } from './campaignRecovery'
import { advanceMasterContinuations } from './masterContinuations'
import { newGame, type GameSave } from './types'

afterEach(()=>vi.unstubAllEnvs())
it('caps recovery access in public mode even with modified later state',()=>{
 vi.stubEnv('MODE','public-soft-launch')
 const save={...newGame(),traceCampaign:{flow:'v11',completed:9},masterScene04:{traceInstalled:true},masterScene05:{complete:true},chapter3:{scene:29}} as unknown as GameSave
 expect(missionLimit(save)).toBe(2)
 expect(v11RecoveryPercent({...save,deliveredEvents:['TA-V11-RECOVERY-002','TA-V11-RECOVERY-010']})).toBe(20)
})
it('does not initialize Scene 11 after Chapter 1 in public mode',()=>{
 vi.stubEnv('MODE','public-soft-launch')
 const save={...newGame(),prologue:{scene01:{masterScene01:true}},masterScene10:{phase:'complete'},deliveredEvents:['TA-CH01-COMPLETE']} as unknown as GameSave
 expect(advanceMasterContinuations(save,1).chapter2Warning).toBeUndefined()
})
