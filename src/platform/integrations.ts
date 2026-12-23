import type {SupabaseClient} from '@supabase/supabase-js'
import {registry,type Manifest} from './manifest'
import {authorizedBytes} from './runtime'
import {storyService} from './storyService'

export type Adapter = (context:{
 story:Manifest
 playerId:string
 saves:ReturnType<typeof storyService>
 load:(episode:number)=>Promise<unknown>
})=>Promise<{mount:(host:HTMLElement)=>()=>void}>

// Register reviewed, compiled adapters only. Downloaded packages are data.
export function integrations(entries:Manifest[],adapters:ReadonlyMap<string,Adapter>){
 const registered=registry(entries,adapters)
 if(registered.has('greyhaven')||entries.some(s=>s.slug==='greyhaven'))throw Error('Reserved story')
 return {
  stories:entries,
  async open(id:string,api:SupabaseClient,owner:string,playerId:string,storage:Storage){
   const entry=registered.get(id)
   if(!entry||entry.story.status!=='published'||!entry.story.available)throw Error('Story unavailable')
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
   const game=await adapter({story,playerId,saves,load})
   if((await api.auth.getSession()).data.session?.user.id!==owner)throw Error('Account changed')
   return {id,version:story.contentVersion,mount:game.mount}
  }
 }
}
export const additional=integrations([],new Map())
