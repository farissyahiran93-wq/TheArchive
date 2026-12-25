import type { SupabaseClient } from '@supabase/supabase-js'
import type { Manifest } from './manifest'
import { storyStorageKey } from './storageKey'

export type Checkpoint = {run_id:string;revision:number;save_version:number;episode:number;scene:number;snapshot:Record<string,unknown>}
type Draft = {version:number;request:string;run:string|null;revision:number;episode:number;scene:number;snapshot:Record<string,unknown>;restart?:{run:string;revision:number}}
export function storyService(api:SupabaseClient, owner:string, story:Manifest, storage: Storage) {
  if(story.id==='greyhaven') throw Error('Use the existing Greyhaven receipt adapter')
  const key=storyStorageKey('pending:v16',owner,story.id)
  async function verify(){
    const {data,error}=await api.auth.getSession()
    if(error || !owner || data.session?.user.id!==owner) throw Error('Sign in to the original account')
  }
  async function submit(draft:Draft){
    await verify()
    if(draft.version!==story.saveSchema || draft.snapshot.story!==story.id) throw Error('Pending save needs original story version')
    const {data,error}=await api.rpc('v16_save',{p_owner:owner,p_story:story.id,p_request:draft.request,p_run:draft.run,
      p_revision:draft.revision,p_version:story.saveSchema,p_episode:draft.episode,p_scene:draft.scene,p_snapshot:draft.snapshot,
      ...(draft.restart?{p_restart:draft.restart}:{})})
    await verify()
    if(error || data?.request!==draft.request || data.story!==story.id || data.revision!==draft.revision+1 ||
      !data.run || (draft.run && data.run!==draft.run)) throw Error(error?.code==='40001'?'Newer checkpoint available. Keep local draft for review.':'Write unconfirmed')
    if(storage.getItem(key)===JSON.stringify(draft)) storage.removeItem(key)
    return data
  }
  function locked<T>(work:()=>Promise<T>){
    return typeof navigator!=='undefined' && navigator.locks ? navigator.locks.request(key,work) : work()
  }
  return {
    async pending():Promise<Draft|null>{
      await verify()
      const raw=storage.getItem(key)
      return raw ? JSON.parse(raw) : null
    },
    async read():Promise<Checkpoint|null>{
      await verify()
      const {data,error}=await api.rpc('v15_read_save',{p_story:story.id})
      await verify()
      if(error || (data && (data.story_id!==story.id || data.save_version!==story.saveSchema || !data.run_id)))
        throw Error('Cannot restore this story version')
      return data
    },
    async settings(update?:{captions:boolean;volume:number}){
      if(import.meta.env.VITE_BACKEND!=='firebase')throw Error('Firebase story settings unavailable')
      await verify()
      const {data,error}=await api.rpc('story_settings',{p_story:story.id,update})
      await verify()
      if(error)throw Error('Settings unconfirmed')
      return data as {captions:boolean;volume:number}|null
    },
    async save(previous:Checkpoint|null,episode:number,scene:number,state:Record<string,unknown>,newGame=false){
      await verify()
      if(newGame&&(!previous||import.meta.env.VITE_BACKEND!=='firebase'))throw Error('Current Firebase checkpoint required')
      return locked(async()=>{
        if(storage.getItem(key)) throw Error('Resolve the pending save before continuing')
        const draft={version:story.saveSchema,request:crypto.randomUUID(),run:newGame?null:previous?.run_id??null,revision:newGame?0:previous?.revision??0,
          ...(newGame&&previous?{restart:{run:previous.run_id,revision:previous.revision}}:{}),
          episode,scene,snapshot:{...state,story:story.id}}
        const encoded=JSON.stringify(draft)
        storage.setItem(key,encoded)
        return submit(JSON.parse(encoded))
      })
    },
    async retry(){
      await verify()
      return locked(async()=>{
        const raw=storage.getItem(key)
        if(raw) return submit(JSON.parse(raw))
      })
    }
  }
}
