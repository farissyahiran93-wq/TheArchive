import { describe, expect, it } from 'vitest'
import { publicBackendConfig } from './config'

describe('public backend configuration', () => {
  it('keeps cloud disabled if settings are absent', () => expect(publicBackendConfig(undefined, undefined)).toBeNull())
  it('accepts secure and local endpoints', () => {
    expect(publicBackendConfig('https://example.supabase.co/', 'sb_publishable_test')).toEqual({ url: 'https://example.supabase.co', publishableKey: 'sb_publishable_test' })
    expect(publicBackendConfig('http://127.0.0.1:54321', 'test')?.url).toBe('http://127.0.0.1:54321')
  })
  it('rejects partial settings, insecure hosts, and obvious server secrets', () => {
    expect(() => publicBackendConfig('https://example.test', undefined)).toThrow()
    expect(() => publicBackendConfig('http://example.test', 'key')).toThrow()
    expect(() => publicBackendConfig('https://example.test', 'sb_secret_test')).toThrow()
    const service = `header.${btoa(JSON.stringify({ role: 'service_role' }))}.signature`
    expect(() => publicBackendConfig('https://example.test', service)).toThrow()
  })
})

