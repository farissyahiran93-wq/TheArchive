import {additional} from './integrations'
import {verifyManifest,type Manifest} from './manifest'
export interface Story {
  id: string
  slug: string
  title: string
  genre: string
  description: string
  cover: string
  status: 'draft' | 'coming-soon' | 'testing' | 'published' | 'archived'
  available: boolean
  order: number
  episodes: { number: number; scenes: number; free: boolean; sha256?: string }[]
  contentVersion: string
  released?: string
}

export const greyhaven: Manifest = {
  manifestVersion:1, adapter:"greyhaven", runtimeApi:{min:1,max:1}, saveSchema:1,
  id:'greyhaven', slug:'greyhaven', title:'Greyhaven',
  genre:'Interactive Detective Mystery',
  description:'Daniel Mercer is missing. His sister Sophie found your number in his contacts. Can you find out why?',
  cover:'/images/investigation-room-poster.jpg',
  status:'testing', available:true, order:1,
  episodes:Array.from({length:5},(_,index)=>({number:index+1,scenes:10,free:index===0})),
  contentVersion:'V13'
}

export const stories: Manifest[] = [verifyManifest(greyhaven), ...additional.stories]

export function visibleStories(catalog: readonly {id:string;status:string;sort_order:number;version?:string}[]) {
  const records = new Map(catalog.map(item=>[item.id,item]))
  return stories.filter(story=>{
    const record = records.get(story.id)
    return story.available && record && ((!record.version && import.meta.env.VITE_PLATFORM_V16!=='true') || record.version===story.contentVersion) &&
      // The server lists testing stories to staff only.
      (import.meta.env.VITE_PLATFORM_V16!=='true'||['published','testing'].includes(record.status)) && ['testing','published'].includes(record.status)
      && ['testing','published'].includes(story.status)
  }).sort((a,b)=>(records.get(a.id)?.sort_order ?? a.order)-(records.get(b.id)?.sort_order ?? b.order))
}

export {storyStorageKey} from './storageKey'
