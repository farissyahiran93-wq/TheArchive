/** Treat refresh rate limits as temporary network failures so the Auth SDK keeps the session. */
export function resilientAuthFetch(projectUrl: string, fetcher: typeof fetch = globalThis.fetch): typeof fetch {
  const project = new URL(projectUrl)
  const tokenPath = `${project.pathname.replace(/\/$/, '')}/auth/v1/token`
  let retryAfter = 0
  return async (input, init) => {
    const raw = typeof input === 'string' || input instanceof URL ? String(input) : input.url
    const url = new URL(raw, project)
    const refreshing = url.origin === project.origin && url.pathname === tokenPath && url.searchParams.get('grant_type') === 'refresh_token'
    if (refreshing && Date.now() < retryAfter) throw new TypeError('Token refresh temporarily rate-limited')
    const result = await fetcher(input, init)
    if (result.status === 429 && refreshing) {
      const header = result.headers.get('Retry-After')
      const seconds = header && /^\d+$/.test(header) ? Number(header) : 60
      retryAfter = Date.now() + Math.min(900, Math.max(1, seconds)) * 1000
      // Auth SDK classifies network failures as retryable and retains the stored
      // refresh token. Other auth errors, including revoked tokens, pass through.
      throw new TypeError('Token refresh temporarily rate-limited')
    }
    return result
  }
}
