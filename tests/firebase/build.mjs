// Build the real live player, with only its Auth connection redirected to the local emulator.
import {build} from 'vite'
Object.assign(process.env,{VITE_BACKEND:'firebase',VITE_FIREBASE_LIVE:'approved',VITE_FIREBASE_PROJECT_ID:'thearchive-ad91f',VITE_FIREBASE_API_KEY:'demo-only',
 VITE_FIREBASE_AUTH_DOMAIN:'thearchive-ad91f.firebaseapp.com',VITE_FIREBASE_STORAGE_BUCKET:'unused',VITE_FIREBASE_MESSAGING_SENDER_ID:'884038035573',VITE_FIREBASE_APP_ID:'demo-web',
 VITE_PLATFORM_V16:'true',VITE_CLOUD_REGISTRATION_ENABLED:'true'})
for(const admin of [false,true]){
 let patched=false
 await build({configLoader:'native',logLevel:'error',mode:admin?'admin-console':'public-soft-launch',envDir:false,base:admin?'/admin/':'/',build:{outDir:'dist-ssr/fb-test-'+(admin?'admin':'player')},
  plugins:[{name:'emulator-auth',enforce:'pre',transform(code,id){
   if(!id.endsWith('/src/platform/firebase.ts'))return
   const next=code.replace("const demo=config.projectId==='demo-thearchive'",'const demo=true')
   patched=next!==code
   return next
  }}]})
 if(!patched)throw Error('Review the emulator patch')
}
