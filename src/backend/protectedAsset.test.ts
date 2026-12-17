import { expect,it,vi } from 'vitest'
import { requestProtectedAsset } from './protectedAsset'

const options={token:'stub-user-session',projectUrl:'https://example.supabase.co',chapter:4,asset:'paid-video'}

it('requests a new chapter-scoped URL using the current session',async()=>{
 const url='https://example.supabase.co/storage/v1/object/sign/chapter-04/media/scene.mp4?token=short'
 const fetcher=vi.fn(async()=>Response.json({url,expiresIn:60}))
 expect((await requestProtectedAsset({...options,fetcher})).href).toBe(url)
 expect(fetcher).toHaveBeenCalledWith('/api/protected-content',expect.objectContaining({
  cache:'no-store',redirect:'error',headers:expect.objectContaining({authorization:'Bearer stub-user-session'}),
  body:JSON.stringify({story:'greyhaven',chapter:4,asset:'paid-video'}),
 }))
 expect(fetcher).toHaveBeenCalledTimes(1)
})

it.each([
 'https://outside.example/storage/v1/object/sign/chapter-04/media/scene.mp4?token=short',
 'https://example.supabase.co/storage/v1/object/sign/chapter-02/media/scene.mp4?token=short',
 'https://example.supabase.co/storage/v1/object/sign/chapter-04/media/scene.mp4',
])('does not accept an unauthorized media URL',async url=>{
 await expect(requestProtectedAsset({...options,fetcher:async()=>Response.json({url})})).rejects.toThrow('Invalid content URL')
})
