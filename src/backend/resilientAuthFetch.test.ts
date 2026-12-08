import { expect, it, vi } from 'vitest'
import { resilientAuthFetch } from './resilientAuthFetch'
it('backs off refresh rate limits without changing other responses', async () => {
 const fetcher=vi.fn().mockResolvedValueOnce(new Response('{}',{status:429})).mockResolvedValueOnce(new Response('{}',{status:401})).mockResolvedValueOnce(new Response('{}',{status:429}))
 const fetch=resilientAuthFetch('https://example.supabase.co',fetcher)
 await expect(fetch('https://example.supabase.co/auth/v1/token?grant_type=refresh_token')).rejects.toThrow('rate-limited')
 await expect(fetch('https://example.supabase.co/auth/v1/token?grant_type=refresh_token')).rejects.toThrow('rate-limited')
 expect(fetcher).toHaveBeenCalledTimes(1)
 expect((await fetch('https://example.supabase.co/rest/v1/players')).status).toBe(401)
 expect((await fetch('https://example.supabase.co/rest/v1/players')).status).toBe(429)
})
it('passes a revoked refresh-token response through', async () => {
 const fetch=resilientAuthFetch('https://example.supabase.co',vi.fn().mockResolvedValue(new Response('{}',{status:401})))
 expect((await fetch('https://example.supabase.co/auth/v1/token?grant_type=refresh_token')).status).toBe(401)
})
