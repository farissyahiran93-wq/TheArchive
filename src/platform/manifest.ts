import type { Story } from './stories'

export type Manifest = Story & {
  manifestVersion: 1
  adapter: string
  saveSchema: number
  runtimeApi: { min: number; max: number }
}
export function verifyManifest(m: Manifest) {
  const valid = (n: number) => Number.isSafeInteger(n) && n > 0
  if (m.manifestVersion !== 1 || !valid(m.runtimeApi.min) || !valid(m.runtimeApi.max) ||
      m.runtimeApi.min > 1 || m.runtimeApi.max < 1 || !valid(m.saveSchema) ||
      ![m.id,m.slug,m.adapter].every(v=>typeof v==='string' && /^[a-z][a-z0-9-]{0,63}$/.test(v)) ||
      !['draft','coming-soon','testing','published','archived'].includes(m.status) ||
      typeof m.available!=='boolean'||!Number.isSafeInteger(m.order)||!m.genre.trim()||!m.title.trim() || !m.description.trim() || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,63}$/.test(m.contentVersion) ||
      !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(png|webp|jpg)$/.test(m.cover) ||
      !Array.isArray(m.episodes) || !m.episodes.length || m.episodes.length>100 ||
      !m.episodes.every((e,i)=>e.number===i+1 && valid(e.scenes) && typeof e.free==='boolean' &&
        (m.id==='greyhaven' || /^[a-f0-9]{64}$/.test(e.sha256??'')) &&
        (!i || !e.free || m.episodes[i-1].free))) throw Error('Incompatible story manifest')
  return m
}
export function registry<T>(items: Manifest[], adapters: ReadonlyMap<string,T>) {
  const result=new Map<string,{story:Manifest;adapter:T}>()
  const slugs=new Set<string>()
  for(const story of items){
    verifyManifest(story)
    const adapter=adapters.get(story.adapter)
    if(!adapter || result.has(story.id) || slugs.has(story.slug)) throw Error('Unknown adapter or duplicate story')
    slugs.add(story.slug)
    result.set(story.id,{story,adapter})
  }
  return result
}
