import {initializeApp,cert} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {getFirestore} from 'firebase-admin/firestore'

let services
export function firebaseServices(){
 const env=process.env, projectId=env.VITE_FIREBASE_PROJECT_ID
 if(env.ARCHIVE_BACKEND!=='firebase'||env.VITE_BACKEND!=='firebase')throw Error('Backend disabled')
 const local=projectId==='demo-thearchive'
 if(local){
  if(env.VERCEL||env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:9099'||env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8080')throw Error('Emulators required')
 }else if(projectId!=='thearchive-ad91f'||env.FIREBASE_AUTH_EMULATOR_HOST||env.FIRESTORE_EMULATOR_HOST||env.ARCHIVE_FIREBASE_LIVE!=='approved')throw Error('Live backend disabled')
 if(!services){
  const options={projectId}
  if(!local){
   const key=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON)
   if(key.project_id!==projectId)throw Error('Project mismatch')
   options.credential=cert(key)
  }
  const app=initializeApp(options,'archive')
  services={auth:getAuth(app),db:getFirestore(app)}
 }
 return services
}

export async function identity(header){
 const {auth,db}=firebaseServices()
 if(!/^Bearer [\w.-]+$/.test(header))throw Error('Unauthorized')
 const token=await auth.verifyIdToken(header.slice(7),true)
 if(token.firebase.sign_in_provider!=='google.com'||!token.email_verified||!/^[-\w]{1,128}$/.test(token.uid))throw Error('Unauthorized')
 // Do not downgrade the V16 staff assurance requirement at cutover.
 if(process.env.VITE_FIREBASE_PROJECT_ID!=='demo-thearchive'&&['ADMIN','OWNER'].includes(token.role)&&!token.firebase.sign_in_second_factor)throw Error('Staff MFA required')
 return {db,uid:token.uid,claim:token.role,login:token.auth_time,avatar:token.picture}
}
