import { createProtectedDelivery } from '../server/protectedDelivery.mjs'
import {runtimeManifest} from '../server/runtimeManifest.mjs'
import {loadPaidManifest} from '../server/v15Manifest.mjs'

// Pilot assets are separate from the explicitly provisioned paid asset inventory.
const manifest = Object.freeze({
  'ch2-candidate-narrative': { chapter: 2, path: 'pilot/chapter2-narrative-candidate.json' },
  'ch2-recovered-audio': { chapter: 2, path: 'media/ch02_s19_recovered_audio_003_final_v2.mp3' },
  'ch2-noah-coffee': { chapter: 2, path: 'media/ch02_s12_noah_failed_coffee.png' },
  'ch2-ana-memory': { chapter: 2, path: 'media/ch02_s16_ana_old_memory.png' },
  'ch2-noah-takeaway': { chapter: 2, path: 'media/ch02_s16_noah_takeaway.png' },
})
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store, private')
  res.setHeader('X-Content-Type-Options','nosniff')
  if (req.method !== 'POST') return res.status(405).json({error:'Method not allowed'})
  if (process.env.ARCHIVE_BACKEND==='firebase' && process.env.VITE_BACKEND==='firebase') {
    try {
      const {createFirebaseDelivery}=await import('../server/firebaseDelivery.mjs')
      const {story,chapter,asset,version,name}=req.body??{}
      const result=await createFirebaseDelivery()({authorization:req.headers.authorization,story,chapter,asset,version,name})
      return res.status(result.status).json(result.body)
    } catch { return res.status(503).json({error:'Content unavailable'}) }
  }
  try {
    const projectUrl=process.env.SUPABASE_URL, publicKey=process.env.SUPABASE_PUBLISHABLE_KEY
    const progressionCheck=async({authorization,chapter})=>{
      const result=await fetch(new URL('/rest/v1/rpc/v12_private_tester_access',projectUrl),{
        method:'POST',headers:{apikey:publicKey,authorization,'content-type':'application/json'},body:JSON.stringify({p_chapter:chapter}),
      })
      return result.ok && await result.json() === true
    }
    const runtime=typeof req.body?.asset==='string'&&req.body.asset.startsWith('runtime-')
    const extra=process.env.VITE_PLATFORM_V16==='true' && req.body?.asset==='story-package' && req.body.story!=='greyhaven'
    const paid=extra||runtime||typeof req.body?.asset==='string'&&req.body.asset.startsWith('paid-')
    if (!paid && (process.env.V15_PRIVATE_PILOT!=='true'||process.env.V15_MANIFEST_SHA256||process.env.V151_RUNTIME_SHA256||process.env.VERCEL_ENV==='production'))
      return res.status(404).json({error:'Not found'})
    if (paid && !extra && req.body.story!=='greyhaven') return res.status(404).json({error:'Not found'})
    const assets=runtime?runtimeManifest(process.env.V151_RUNTIME_MANIFEST,process.env.V151_RUNTIME_SHA256):paid?loadPaidManifest(process.env.V15_PAID_ASSET_MANIFEST,process.env.V15_MANIFEST_SHA256):manifest
    const selected=process.env.ARCHIVE_BACKEND??'supabase'
    if(selected!=='supabase'||(process.env.VITE_BACKEND??'supabase')!=='supabase')throw Error()
    const deliver=createProtectedDelivery({projectUrl,publicKey,serviceKey:process.env.SUPABASE_SECRET_KEY,manifest:assets,progressionCheck,paid})
    const result=await deliver({authorization:req.headers.authorization,story:req.body?.story,chapter:req.body?.chapter,asset:req.body?.asset,version:req.body?.version})
    return res.status(result.status).json(result.body)
  } catch { return res.status(503).json({error:'Content unavailable'}) }
}


