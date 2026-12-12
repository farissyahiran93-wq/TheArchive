/** Server-only delivery. Asset keys are resolved against a trusted manifest. */
export function createProtectedDelivery({ projectUrl, publicKey, serviceKey, manifest, progressionCheck, paid = false, fetcher = fetch }) {
  const root = new URL(projectUrl)
  if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash) throw new Error('Invalid project URL')
  if (!publicKey || !serviceKey || !manifest || typeof manifest !== 'object') throw new Error('Missing server configuration')
  return async function deliver({ authorization, chapter, asset }) {
    if (!/^Bearer [A-Za-z0-9._-]+$/.test(authorization || '')) return { status: 401, body: { error: 'Authentication required' } }
    if (!Number.isInteger(chapter) || chapter < 2 || chapter > 5 || typeof asset !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(asset)) return { status: 400, body: { error: 'Invalid request' } }
    const entry = Object.hasOwn(manifest, asset) ? manifest[asset] : undefined
    if (!entry || entry.chapter !== chapter || typeof entry.path !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_./-]*$/.test(entry.path) || entry.path.split('/').some(part=>part==='..'||part==='.'||part==='')) return { status: 404, body: { error: 'Not found' } }
    const headers = { apikey: publicKey, authorization, 'content-type': 'application/json' }
    let verified, decision
    try {
      verified = await fetcher(new URL('/auth/v1/user',root), { headers })
      if (!verified.ok) return { status: 401, body: { error: 'Invalid session' } }
      const rpc = paid ? 'v13_paid_delivery_access' : 'v12_chapter_access'
      decision = await fetcher(new URL('/rest/v1/rpc/'+rpc,root), { method:'POST', headers, body:JSON.stringify({p_chapter:chapter}) })
      if (!decision.ok) return { status: 503, body: { error: 'Access check unavailable' } }
      if (await decision.json() !== true) return { status: 403, body: { error: 'Chapter unavailable' } }
      // The paid RPC checks trusted progression and ownership together.
      // The isolated tester pilot still requires its own separate policy.
      if (!paid) {
        if (typeof progressionCheck !== 'function') return { status: 503, body: { error: 'Progress verification unavailable' } }
        if (await progressionCheck({ authorization, chapter }) !== true) return { status: 403, body: { error: 'Progress requirement not met' } }
      }
      const path=entry.path.split('/').map(encodeURIComponent).join('/')
      const signedPath=`/object/sign/chapter-${String(chapter).padStart(2,'0')}/${path}`
      const signed=await fetcher(new URL('/storage/v1'+signedPath,root), {method:'POST',headers:{apikey:serviceKey,authorization:`Bearer ${serviceKey}`,'content-type':'application/json'},body:JSON.stringify({expiresIn:60})})
      if (!signed.ok) return { status: 503, body: { error: 'Content unavailable' } }
      const value=await signed.json()
      if (typeof value.signedURL !== 'string' || !value.signedURL.startsWith(signedPath+'?')) return { status: 503, body: { error: 'Content unavailable' } }
      const url=new URL('/storage/v1'+value.signedURL,root)
      if(url.pathname!=='/storage/v1'+signedPath||url.hash||!url.searchParams.get('token'))return { status: 503, body: { error: 'Content unavailable' } }
      return { status:200, body:{ url:url.href, expiresIn:60 } }
    } catch { return { status:503, body:{error:'Content unavailable'} } }
  }
}

