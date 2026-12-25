import {identity} from '../server/firebaseAdmin.mjs'
import {dispatch} from '../server/firebasePlatform.mjs'
import {gunzipSync,gzipSync} from 'node:zlib'

export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 if(req.method!=='POST')return res.status(405).end()
 let ctx
 try{ctx=await identity(req.headers.authorization)}
 catch{return res.status(401).json({error:'Authentication required'})}
 try{
  const {op,compressed}=req.body
  const params=compressed?JSON.parse(gunzipSync(Buffer.from(compressed,'base64'),{maxOutputLength:24000000})):req.body.params
  const result=await dispatch(ctx,op,params)
  if(op==='v12_read_save'||op==='v15_read_save'){
   return res.status(200).json({compressed:gzipSync(JSON.stringify(result)).toString('base64')})
  }
  return res.status(200).json({data:result})
 }catch(e){
  const status=e.message==='Forbidden'?403:e.message==='Conflict'?409:400
  return res.status(status).json({error:status===409?'Conflict':'Request rejected'})
 }
}
