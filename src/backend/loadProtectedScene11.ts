import { installChapter2Warning } from '../game/chapter2WarningContent'
import { requestProtectedAsset } from './protectedAsset'

/** Fetch a signed package as data, validate it, and never evaluate its contents. */
export async function loadProtectedScene11({token,projectUrl,fetcher=fetch}:{token:string;projectUrl:string;fetcher?:typeof fetch}):Promise<void> {
 const signed=await requestProtectedAsset({token,projectUrl,chapter:2,asset:'ch2-candidate-narrative',fetcher})
 const data=await fetcher(signed,{cache:'no-store',redirect:'error'})
 if(!data.ok) throw Error('Protected content expired or unavailable')
 const contentLength=Number(data.headers.get('content-length'))
 if (Number.isFinite(contentLength) && contentLength>1000000) throw Error('Protected content is too large')
 const text=await data.text()
 if(text.length>1000000)throw Error('Protected content is too large')
 installChapter2Warning(JSON.parse(text) as unknown)
}
