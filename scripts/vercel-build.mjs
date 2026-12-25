// Vercel entry point. VITE_BACKEND selects one complete release path. Nothing is mixed.
import {spawnSync} from 'node:child_process'

const env={...process.env}
const run=(...args)=>{
 const result=spawnSync(args[0],args.slice(1),{stdio:'inherit',env,shell:false})
 if(result.status!==0)process.exit(result.status??1)
}
const out='dist-ssr/public-soft-launch-candidate'
const vite=(mode,...rest)=>run('node','node_modules/vite/bin/vite.js','build','--configLoader','native','--mode',mode,...rest)

if((env.VITE_BACKEND??'supabase')!=='firebase'){
 run('node','scripts/prepare-vercel-player.mjs')
 run('node','scripts/package-v15-private.mjs')
 run('node','scripts/package-v151.mjs')
 run('npm','run','build:public')
}else{
 const expected={ARCHIVE_BACKEND:'firebase',VITE_FIREBASE_PROJECT_ID:'thearchive-ad91f',VITE_FIREBASE_LIVE:'approved',
  ARCHIVE_FIREBASE_LIVE:'approved',VITE_PLATFORM_V16:'true',VITE_CLOUD_REGISTRATION_ENABLED:'true'}
 const wrong=Object.entries(expected).filter(([k,v])=>env[k]!==v).map(([k])=>k)
 for(const k of ['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_APP_ID','VITE_FIREBASE_STORAGE_BUCKET','VITE_FIREBASE_MESSAGING_SENDER_ID','FIREBASE_SERVICE_ACCOUNT_JSON'])if(!env[k]?.trim())wrong.push(k)
 for(const k of ['FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST','VITE_OWNER_PREVIEW','VITE_FIREBASE_SERVICE_ACCOUNT_JSON'])if(env[k])wrong.push(k+' must be removed')
 if(wrong.length)throw Error('Check these Vercel variables: '+wrong.join(', '))
 let key
 try{key=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON)}catch{throw Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON')}
 if(key.project_id!=='thearchive-ad91f'||!key.private_key||!key.client_email)throw Error('FIREBASE_SERVICE_ACCOUNT_JSON belongs to another project')
 // Keep leftover Supabase settings out of the published player.
 for(const k of Object.keys(env))if(/^VITE_(?:QA_)?SUPABASE_/.test(k))delete env[k]
 const {checkLive}=await import('./firebase-readiness.mjs')
 const pending=await checkLive(env)
 if(pending.length)throw Error('Firebase is not ready:\n'+pending.join('\n'))
 run('node','scripts/package-v15-private.mjs')
 vite('public-soft-launch','--outDir',out)
 const {auditFirebasePlayer}=await import('./firebase-release-audit.mjs')
 const failures=auditFirebasePlayer(out)
 if(failures.length)throw Error('Player release audit failed:\n'+failures.join('\n'))
 // Staff code is a separate bundle. Every staff action is still authorized by the API.
 vite('admin-console','--base','/admin/','--outDir',out+'/admin')
 console.log('Firebase release ready')
}
