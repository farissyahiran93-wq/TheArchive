import { createProtectedDelivery } from '../server/protectedDelivery.mjs'

// These are pilot copies only. Original public paths remain exposed until migration completes.
// Tester access is verified server-side; local story progression remains a separate game guard.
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
  try {
    const projectUrl=process.env.SUPABASE_URL, publicKey=process.env.SUPABASE_PUBLISHABLE_KEY
    const progressionCheck=async({authorization,chapter})=>{
      const result=await fetch(new URL('/rest/v1/rpc/v12_private_tester_access',projectUrl),{
        method:'POST',headers:{apikey:publicKey,authorization,'content-type':'application/json'},body:JSON.stringify({p_chapter:chapter}),
      })
      return result.ok && await result.json() === true
    }
    const deliver=createProtectedDelivery({projectUrl,publicKey,serviceKey:process.env.SUPABASE_SECRET_KEY,manifest,progressionCheck})
    const result=await deliver({authorization:req.headers.authorization,chapter:req.body?.chapter,asset:req.body?.asset})
    return res.status(result.status).json(result.body)
  } catch { return res.status(503).json({error:'Content unavailable'}) }
}


