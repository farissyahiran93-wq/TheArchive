/** Authorize one asset. The caller may use the URL only within its expected
 * chapter and must request a fresh URL after expiry or a session change. */
export async function requestProtectedAsset({token,projectUrl,chapter,asset,fetcher=fetch}:{
  token:string; projectUrl:string; chapter:number; asset:string; fetcher?:typeof fetch;
}): Promise<URL> {
  if(!token)throw Error('Sign in is required')
  if(!Number.isInteger(chapter)||chapter<2||chapter>5)throw Error('Invalid episode')
  const project=new URL(projectUrl)
  if(project.protocol!=='https:'||project.username||project.password)throw Error('Invalid project URL')
  const response=await fetcher('/api/protected-content',{
    method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},
    body:JSON.stringify({story:'greyhaven',chapter,asset}),cache:'no-store',redirect:'error',
  })
  if(!response.ok)throw Error(response.status===403?'Episode is unavailable':'Protected content could not be loaded')
  const payload:unknown=await response.json()
  if(!payload||typeof payload!=='object'||!('url' in payload)||typeof payload.url!=='string')throw Error('Invalid content response')
  const signed=new URL(payload.url)
  const prefix=`/storage/v1/object/sign/chapter-${String(chapter).padStart(2,'0')}/`
  if(signed.origin!==project.origin||!signed.pathname.startsWith(prefix)||signed.pathname===prefix
    ||signed.username||signed.password||signed.hash||!signed.searchParams.get('token'))throw Error('Invalid content URL')
  return signed
}
