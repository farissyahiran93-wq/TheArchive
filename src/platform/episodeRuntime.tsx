import { createRoot } from 'react-dom/client'
import type { SupabaseClient } from '@supabase/supabase-js'
import { bindAccount } from '../backend/accountScope'
import { ChapterAccess } from '../backend/chapterAccess'
import { configureMedia } from './runtimeMedia'

// Loaded only after the host has verified the server-pinned package digest.
// Scope the database before importing the store, including on a fresh device.
export async function prepare(api:SupabaseClient, owner:string, name:string, media:Record<string,string>,
  fetchMedia:(name:string)=>Promise<Blob>) {
  bindAccount(api,owner,name)
  configureMedia(media,fetchMedia)
  const {default:Game} = await import('../GameEntry')
  const {flushCheckpoint} = await import('../game/flushCheckpoint')
  const {useGameStore,suspendRuntime} = await import('../game/store')
  const {restoreEmptyDevice} = await import('../game/save')
  const {resumeLabel,hasInvestigation} = await import('../game/sceneLibrary')
  const episode = Number(import.meta.env.VITE_RUNTIME_EPISODE)
  return {
    restoreEmptyDevice,
    mount(node:HTMLElement, chapters:number[], start:boolean) {
      const root = createRoot(node)
      root.render(<ChapterAccess.Provider value={chapters}><Game startEpisode={start?episode:undefined}/></ChapterAccess.Provider>)
      return () => {
        suspendRuntime()
        root.unmount()
      }
    },
    async flush() {
      await flushCheckpoint()
      const {save,saveError,recoveryRequired} = useGameStore.getState()
      if (saveError || recoveryRequired) throw Error('Resolve the save warning first.')
      return hasInvestigation(save) ? resumeLabel(save) : undefined
    },
  }
}
