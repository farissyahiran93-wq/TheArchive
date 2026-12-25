import { createAdminOverview } from '../server/adminOverview.mjs'
export default async function handler(req,res) {
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if([process.env.ARCHIVE_BACKEND,process.env.VITE_BACKEND].some(value=>value&&value!=='supabase'))return res.status(404).end()
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'})
 try {
  const overview=createAdminOverview({projectUrl:process.env.SUPABASE_URL,publicKey:process.env.SUPABASE_PUBLISHABLE_KEY,serviceKey:process.env.SUPABASE_SECRET_KEY})
  const result=await overview({authorization:req.headers.authorization})
  return res.status(result.status).json(result.body)
 } catch { return res.status(503).json({error:'Administration unavailable'}) }
}
