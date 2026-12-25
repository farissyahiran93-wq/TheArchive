import type { SupabaseClient } from '@supabase/supabase-js'
import { decompressFromUTF16 } from 'lz-string'
import { openDB } from 'idb'
import { scopedKey } from '../backend/accountScope'
import { episodeOf } from './episode'
import type { GameSave } from '../game/types'
import type { prepare } from './episodeRuntime'

export type Runtime = Awaited<ReturnType<typeof prepare>>

export async function syncBeforeLogout(owner: string) {
  if (import.meta.env.VITE_CLOUD_REGISTRATION_ENABLED !== 'true') return
  const db = await openDB(scopedKey('the-archive-reboot'),1,{
    upgrade(connection){connection.createObjectStore('saves')}
  })
  try {
    const save: GameSave | undefined = await db.get('saves','primary')
    if (sessionStorage.getItem(scopedKey('the-archive-reboot:pending-save:v1'))) throw Error('Pending local save')
    if (!save?.cloudRegistrationRequest || save.cloudSyncSuspended) return
    const {SyncJournal} = await import('../backend/syncJournal')
    const state = await new SyncJournal().inspect(save.cloudRegistrationRequest)
    if (state && state.playerId !== owner) throw Error('Account changed')
    if (state && !state.latest && !state.pending && state.acknowledgedLocalRevision >= (save.saveRevision ?? 0)) return
    const {syncCloudSave} = await import('../backend/cloudCheckpoint')
    await syncCloudSave(save.cloudRegistrationRequest, save)
  } finally { db.close() }
}

export async function localSummary() {
  const db = await openDB(scopedKey('the-archive-reboot'),1,{
    upgrade(connection){connection.createObjectStore('saves')}
  })
  try {
    let save:GameSave|undefined = await db.get('saves','primary')
    const pending = sessionStorage.getItem(scopedKey('the-archive-reboot:pending-save:v1'))
    if (pending) {
      try {
        const journal = JSON.parse(pending.startsWith('LZ1:') ? decompressFromUTF16(pending.slice(4)) : pending)
        if (journal.save?.saveRevision > (save?.saveRevision??0)) save=journal.save
      } catch { /* The runtime handles recovery. Never discard the original journal here. */ }
    }
    return {chapter:episodeOf(save), empty:!save && !pending,
      started:!!(save?.masterOpening && save.saveRevision || save?.prologue || save?.player || save?.chapter1 || save?.chapter2Access || save?.e01)}
  } finally {db.close()}
}

const privateBucket = 'thearchive-ad91f-greyhaven-private'
const digest = async (bytes:ArrayBuffer) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
const mediaTypes: Record<string,string> = {jpg:'image/jpeg',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',mp4:'video/mp4'}

/** One media file of an additional story's chapter (Firebase only). The server checks access; the digest is verified here. */
export async function storyMedia(api:SupabaseClient,owner:string,story:import('./manifest').Manifest,chapter:number,name:string) {
  const session = (await api.auth.getSession()).data.session
  if (!session || session.user.id!==owner) throw Error('Account changed')
  if (import.meta.env.VITE_BACKEND!=='firebase' || story.id==='greyhaven') throw Error('Story media unavailable')
  const ticket = await fetch('/api/protected-content',{method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
    body:JSON.stringify({story:story.id,version:story.contentVersion,chapter,asset:'story-media',name})})
  if (!ticket.ok) throw Error(ticket.status===403?'Access pending':'Delivery unavailable')
  const {url,sha256,ext} = await ticket.json() as {url:string;sha256:string;ext:string}
  const signed = new URL(url)
  if (signed.origin!=='https://storage.googleapis.com' || signed.username || signed.password || signed.hash ||
      !signed.searchParams.get('X-Goog-Signature') || !/^[0-9a-f]{64}$/.test(sha256) || !Object.hasOwn(mediaTypes,ext) ||
      signed.pathname!=='/'+privateBucket+'/stories/'+story.id+'/'+story.contentVersion+'/media/'+sha256+'.'+ext)
    throw Error('Invalid asset ticket')
  const response = await fetch(signed,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
  if (!response.ok) throw Error('Download failed')
  const bytes = await response.arrayBuffer()
  if (await digest(bytes)!==sha256 || (await api.auth.getSession()).data.session?.user.id!==owner) throw Error('Content verification failed')
  return new Blob([bytes],{type:mediaTypes[ext]})
}

export async function authorizedBytes(api:SupabaseClient,owner:string,chapter:number,asset:string,story?:import('./manifest').Manifest) {
  const session = (await api.auth.getSession()).data.session
  if (!session || session.user.id!==owner) throw Error('Account changed')
  if(import.meta.env.VITE_BACKEND==='firebase'&&import.meta.env.VITE_FIREBASE_PROJECT_ID==='demo-thearchive'){
    if(location.origin!=='http://localhost:4398'||chapter!==1||story||!/^runtime-1(-[a-f0-9]{24})?$/.test(asset))throw Error('Demo opening only')
    const res=await fetch('/api/demo-opening',{method:'POST',cache:'no-store',redirect:'error',
      headers:{Authorization:'Bearer '+session.access_token,'X-Asset':asset}})
    if(!res.ok)throw Error('Opening unavailable')
    const bytes=await res.arrayBuffer()
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
    if(digest!==res.headers.get('X-Content-SHA256')||(await api.auth.getSession()).data.session?.user.id!==owner)throw Error('Content verification failed')
    return bytes
  }
  const ticket = await fetch('/api/protected-content',{
    method:'POST',cache:'no-store',redirect:'error',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},
    body:JSON.stringify({story:story?.id??'greyhaven',version:story?.contentVersion,chapter,asset})
  })
  if (!ticket.ok) throw Error(ticket.status===403?'Access pending':'Delivery unavailable')
  const {url,sha256} = await ticket.json()
  const signed = new URL(url)
  const firebase = import.meta.env.VITE_BACKEND==='firebase'
  const project = new URL(firebase ? 'https://storage.googleapis.com' : import.meta.env.VITE_SUPABASE_URL)
  const runtime = asset==='runtime-'+chapter
  if (story && (asset!=='story-package'||story.episodes[chapter-1]?.sha256!==sha256)) throw Error('Untrusted package')
  const prefix = firebase ? (story ? '/'+privateBucket+'/stories/'+story.id+'/'+story.contentVersion+'/episodes/'+chapter+'/'+sha256 :
    '/'+privateBucket+'/chapter-0'+chapter+'/'+(runtime?'runtime':'media')+'/'+sha256) : story ? '/storage/v1/object/sign/chapter-01/stories/'+story.id+'/'+story.contentVersion+'/episodes/'+chapter+'/'+sha256 : '/storage/v1/object/sign/chapter-0'+chapter+'/'+(runtime?'runtime':'media')+'/'+sha256
  if (project.protocol!=='https:' || signed.origin!==project.origin || signed.username || signed.password ||
      signed.hash || !signed.searchParams.get(firebase?'X-Goog-Signature':'token') || !/^[0-9a-f]{64}$/.test(sha256) ||
      !(story||runtime?['.json']:['.png','.mp3','.mp4']).some(ext=>signed.pathname===prefix+ext))
    throw Error('Invalid asset ticket')
  const response = await fetch(signed,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
  if (!response.ok) throw Error('Download failed')
  const bytes = await response.arrayBuffer()
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
  if (hash!==sha256 || (await api.auth.getSession()).data.session?.user.id!==owner) throw Error('Content verification failed')
  return bytes
}

export async function loadRuntime(api:SupabaseClient,owner:string,name:string,chapter:number) {
  const data = await authorizedBytes(api,owner,chapter,'runtime-'+chapter)
  const packet = JSON.parse(new TextDecoder().decode(data))
  if (packet.chapter!==chapter || packet.story!=='greyhaven' || typeof packet.code!=='string' ||
    typeof packet.css!=='string' || !packet.media) throw Error('Incorrect runtime')
  const url = URL.createObjectURL(new Blob([packet.code],{type:'text/javascript'}))
  try {
    const module: {prepare:typeof prepare} = await import(/* @vite-ignore */ url)
    const runtime = await module.prepare(api,owner,name,packet.media,async asset=>{
      const n=Number(/^(?:paid|runtime)-([1-5])-[a-f0-9]{24}$/.exec(asset)?.[1])
      if (!n || n>chapter) throw Error('Incorrect media')
      const bytes=await authorizedBytes(api,owner,n,asset)
      const type=n===5?'video/mp4':Object.keys(packet.media).some(k=>packet.media[k]===asset&&k.endsWith('.png'))?'image/png':'audio/mpeg'
      return new Blob([bytes],{type})
    })
    return {...runtime,css:packet.css as string,chapter}
  } finally {URL.revokeObjectURL(url)}
}
