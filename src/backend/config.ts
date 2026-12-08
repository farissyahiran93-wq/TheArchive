export interface PublicBackendConfig { url: string; publishableKey: string }

/** A missing configuration disables cloud features; it never supplies a fallback project. */
export function publicBackendConfig(url: string | undefined, key: string | undefined): PublicBackendConfig | null {
  if (!url?.trim() && !key?.trim()) return null
  if (!url?.trim() || !key?.trim()) throw new Error('Supabase URL and publishable key must both be configured')
  let parsed: URL
  try { parsed = new URL(url) } catch { throw new Error('Invalid Supabase URL') }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)
  if ((parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:')) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('Invalid Supabase URL')
  }
  if (key.startsWith('sb_secret_')) throw new Error('A server secret must not be used in browser configuration')
  if (key.split('.').length === 3) {
    try {
      const payload = key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const decoded = JSON.parse(atob(payload)) as { role?: unknown }
      if (decoded.role !== 'anon') throw new Error('Unexpected key role')
    } catch { throw new Error('Only an anonymous or publishable key may be used in the browser') }
  } else if (!key.startsWith('sb_publishable_') && !local) {
    throw new Error('Only an anonymous or publishable key may be used in the browser')
  }
  return { url: parsed.toString().replace(/\/$/, ''), publishableKey: key }
}

