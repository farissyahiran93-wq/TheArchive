import { describe, expect, it, vi } from 'vitest'
import { chapter2Warning } from '../content/chapter2Warning'
import { parseChapter2WarningPackage } from './chapter2WarningContent'
import { loadProtectedScene11 } from '../backend/loadProtectedScene11'
const pack={version:1,chapter:2,sections:{chapter2Warning:{chapter2Warning}}}
describe('protected Scene 11 loader',()=>{
 it('accepts the unchanged authored Scene 11 structure',()=>expect(parseChapter2WarningPackage(pack)).toEqual(chapter2Warning))
 it('rejects incomplete and invalid branch data',()=>{
  expect(()=>parseChapter2WarningPackage({version:1,chapter:2,sections:{}})).toThrow()
  const broken=structuredClone(pack);broken.sections.chapter2Warning.chapter2Warning.turns[0].options=[]
  expect(()=>parseChapter2WarningPackage(broken)).toThrow()
 })
 it('loads validated JSON only from the configured Supabase origin',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({url:'https://example.supabase.co/storage/v1/object/sign/chapter-02/pilot/data.json?token=x'}),{status:200})).mockResolvedValueOnce(new Response(JSON.stringify(pack),{status:200}))
  await expect(loadProtectedScene11({token:'token',projectUrl:'https://example.supabase.co',fetcher})).resolves.toBeUndefined()
  expect(fetcher).toHaveBeenCalledTimes(2)
 })
 it('rejects another origin and never requests it',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({url:'https://other.test/storage/v1/object/sign/chapter-02/data'}),{status:200}))
  await expect(loadProtectedScene11({token:'token',projectUrl:'https://example.supabase.co',fetcher})).rejects.toThrow('Invalid content URL')
  expect(fetcher).toHaveBeenCalledTimes(1)
 })
})
