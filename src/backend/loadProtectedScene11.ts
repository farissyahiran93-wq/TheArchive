import { installChapter2Warning } from '../game/chapter2WarningContent'

/** Fetch a signed package as data, validate it, and never evaluate its contents. */
export async function loadProtectedScene11({token,projectUrl,fetcher=fetch}:{token:string;projectUrl:string;fetcher?:typeof fetch}):Promise<void> {
 if (!token) throw Error('Sign in is required')
 const project=new URL(projectUrl)
 if (project.protocol!=='https:') throw Error('Invalid project URL')
 const response=await fetcher('/api/protected-content',{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({chapter:2,asset:'ch2-candidate-narrative'}),cache:'no-store'})
 if (!response.ok) throw Error(response.status===403?'Chapter 2 is unavailable':'Protected content could not be loaded')
 const payload:unknown=await response.json()
 if (!payload || typeof payload!=='object' || !('url' in payload) || typeof payload.url!=='string') throw Error('Invalid content response')
 const signed=new URL(payload.url)
 if (signed.origin!==project.origin || !signed.pathname.startsWith('/storage/v1/object/sign/chapter-02/') || signed.username || signed.password) throw Error('Invalid content URL')
 const data=await fetcher(signed,{cache:'no-store',redirect:'error'})
 if(!data.ok) throw Error('Protected content expired or unavailable')
 const contentLength=Number(data.headers.get('content-length'))
 if (Number.isFinite(contentLength) && contentLength>1000000) throw Error('Protected content is too large')
 const text=await data.text()
 if(text.length>1000000)throw Error('Protected content is too large')
 installChapter2Warning(JSON.parse(text) as unknown)
}
