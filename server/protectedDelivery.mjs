/** Server-only delivery. Asset keys are resolved against a trusted manifest. */
export function createProtectedDelivery({ projectUrl, publicKey, serviceKey, manifest, progressionCheck, paid = false, fetcher = fetch, firebaseAccess }) {
  const root = new URL(projectUrl)
  if (root.protocol !== 'https:' || root.username || root.password || root.search || root.hash) throw new Error('Invalid project URL')
  if (!publicKey || !serviceKey || !manifest || typeof manifest !== 'object') throw new Error('Missing server configuration')
  return async function deliver({ authorization, story = 'greyhaven', chapter, asset, version }) {
    const additional = story!=='greyhaven'
    if (additional && (!paid || asset!=='story-package' || typeof story!=='string' ||
      !/^[a-z][a-z0-9-]{0,63}$/.test(story) || typeof version!=='string' || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,63}$/.test(version)))
      return {status:404,body:{error:'Unknown story'}}
    if (!/^Bearer [A-Za-z0-9._-]+$/.test(authorization || '')) return { status: 401, body: { error: 'Authentication required' } }
    if (!Number.isInteger(chapter) || chapter < (additional || paid && /^runtime-1(?:-|$)/.test(asset) ? 1 : 2) || chapter > (additional?100:5) || typeof asset !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(asset)) return { status: 400, body: { error: 'Invalid request' } }
    const entry = additional ? {story,chapter,path:'pending'} : Object.hasOwn(manifest, asset) ? manifest[asset] : undefined
    if (!entry || (entry.story !== undefined && entry.story !== story) || entry.chapter !== chapter || typeof entry.path !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_./-]*$/.test(entry.path) || entry.path.split('/').some(part=>part==='..'||part==='.'||part==='')) return { status: 404, body: { error: 'Not found' } }
    const headers = { apikey: publicKey, authorization, 'content-type': 'application/json' }
    let verified, decision
    try {
      if(firebaseAccess){
        if(!paid)return {status:403,body:{error:'Pilot disabled'}}
        const result=await firebaseAccess(authorization,story,chapter,version)
        if(additional&&typeof result==='string'&&/^[0-9a-f]{64}$/.test(result)){
          entry.sha256=result
          entry.path=`stories/${story}/${version}/episodes/${chapter}/${result}.json`
        }else if(additional||result!==true)return {status:403,body:{error:'Access denied'}}
      }else{
      verified = await fetcher(new URL('/auth/v1/user',root), { headers, redirect:'error', cache:'no-store' })
      if (!verified.ok) return { status: 401, body: { error: 'Invalid session' } }
      if (paid) {
        const user=await verified.json()
        if(typeof user?.id!=='string'||!user.id||user.is_anonymous===true)return { status:401,body:{error:'Invalid session'} }
      }
      if (additional) {
        const ticket=await fetcher(new URL('/rest/v1/rpc/v16_ticket',root),{method:'POST',headers,redirect:'error',cache:'no-store',body:JSON.stringify({p_story:story,p_chapter:chapter,p_version:version})})
        const digest=ticket.ok && await ticket.json()
        if(typeof digest!=='string'||! /^[a-f0-9]{64}$/.test(digest))return {status:403,body:{error:'Story unavailable'}}
        entry.sha256=digest
        entry.path=`stories/${story}/${version}/episodes/${chapter}/${digest}.json`
      } else {
      const rpc = paid && ['runtime','audio'].includes(entry.kind) ? 'v151_runtime' : paid ? 'v15_delivery' : 'v12_chapter_access'
      decision = await fetcher(new URL('/rest/v1/rpc/'+rpc,root), { method:'POST', headers, redirect:'error', cache:'no-store', body:JSON.stringify(paid ? {p_story:story,p_chapter:chapter} : {p_chapter:chapter}) })
      if (!decision.ok) return { status: 503, body: { error: 'Access check unavailable' } }
      if (await decision.json() !== true) return { status: 403, body: { error: 'Chapter unavailable' } }
      // The paid RPC checks trusted progression and ownership together.
      // The isolated tester pilot still requires its own separate policy.
      if (!paid) {
        if (typeof progressionCheck !== 'function') return { status: 503, body: { error: 'Progress verification unavailable' } }
        if (await progressionCheck({ authorization, chapter }) !== true) return { status: 403, body: { error: 'Progress requirement not met' } }
      }
      }
      }
      const path=entry.path.split('/').map(encodeURIComponent).join('/')
      const signedPath=`/object/sign/chapter-${additional?'01':String(chapter).padStart(2,'0')}/${path}`
      const signed=await fetcher(new URL('/storage/v1'+signedPath,root), {method:'POST',redirect:'error',cache:'no-store',headers:{apikey:serviceKey,authorization:`Bearer ${serviceKey}`,'content-type':'application/json'},body:JSON.stringify({expiresIn:60})})
      if (!signed.ok) return { status: 503, body: { error: 'Content unavailable' } }
      const value=await signed.json()
      if (typeof value.signedURL !== 'string' || !value.signedURL.startsWith(signedPath+'?')) return { status: 503, body: { error: 'Content unavailable' } }
      const url=new URL('/storage/v1'+value.signedURL,root)
      if(url.pathname!=='/storage/v1'+signedPath||url.hash||!url.searchParams.get('token'))return { status: 503, body: { error: 'Content unavailable' } }
      return { status:200, body:{ url:url.href, expiresIn:60, ...(paid ? {sha256:entry.sha256} : {}) } }
    } catch { return { status:503, body:{error:'Content unavailable'} } }
  }
}

