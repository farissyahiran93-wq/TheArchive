import type {SupabaseClient} from '@supabase/supabase-js'
import {registry,type Manifest} from './manifest'
import {authorizedBytes,storyMedia} from './runtime'
import {storyService} from './storyService'
import {apartment307} from '../stories/apartment307/manifest.generated'

export type Adapter = (context:{
 story:Manifest
 playerId:string
 saves:ReturnType<typeof storyService>
 /** Chapter package (data only). Before asking for chapter n>1, save progress at the last scene of chapter n-1. */
 load:(episode:number)=>Promise<unknown>
 /** One media file of a chapter, verified by digest. The adapter owns any object URL it makes from it. */
 media:(episode:number,name:string)=>Promise<Blob>
 /** Episodes this account opens now (free, purchased, or every episode for staff). */
 access:readonly number[]
 /** Shows the platform's purchase dialog for a locked episode. */
 requestAccess:(episode:number)=>void
})=>Promise<{mount:(host:HTMLElement)=>()=>void}>
export type Host = {access:readonly number[];requestAccess:(episode:number)=>void}

// Register reviewed, compiled adapters only. Downloaded packages are data.
export function integrations(entries:Manifest[],adapters:ReadonlyMap<string,Adapter>){
 const registered=registry(entries,adapters)
 if(registered.has('greyhaven')||entries.some(s=>s.slug==='greyhaven'))throw Error('Reserved story')
 return {
  stories:entries,
  async open(id:string,api:SupabaseClient,owner:string,playerId:string,storage:Storage,host:Host={access:[],requestAccess:()=>{}}){
   const entry=registered.get(id)
   if(!entry||!['testing','published'].includes(entry.story.status)||!entry.story.available)throw Error('Story unavailable')
   const {story,adapter}=entry
   const saves=storyService(api,owner,story,storage)
   const load=async(episode:number)=>{
    if(!Number.isInteger(episode)||!story.episodes[episode-1])throw Error('Unknown episode')
    const bytes=await authorizedBytes(api,owner,episode,'story-package',story)
    const packet=JSON.parse(new TextDecoder().decode(bytes))
    if(packet.story!==id||packet.version!==story.contentVersion||packet.episode!==episode||!Object.hasOwn(packet,'data'))
     throw Error('Incorrect story package')
    return packet.data as unknown
   }
   const media=async(episode:number,name:string)=>{
    if(!Number.isInteger(episode)||!story.episodes[episode-1])throw Error('Unknown episode')
    return storyMedia(api,owner,story,episode,name)
   }
   const game=await adapter({story,playerId,saves,load,media,access:host.access,requestAccess:host.requestAccess})
   if((await api.auth.getSession()).data.session?.user.id!==owner)throw Error('Account changed')
   return {id,version:story.contentVersion,mount:game.mount}
  }
 }
}
// Apartment 307: the manifest pins each chapter package; the app itself loads only when the story is opened.
export const additional=integrations([apartment307],new Map<string,Adapter>([
 ['apartment307',async context=>(await import('../stories/apartment307/adapter')).apartment307Adapter(context)],
]))
