import { expect, it, vi } from 'vitest'
it('does not enable live cloud access in normal unit tests', async () => {
 vi.stubEnv('VITE_CLOUD_REGISTRATION_ENABLED','true')
 vi.stubEnv('VITE_CLOUD_TEST_ENABLED','false')
 const { cloudRegistrationEnabled }=await import('./cloudRegistration')
 expect(cloudRegistrationEnabled).toBe(false)
})
