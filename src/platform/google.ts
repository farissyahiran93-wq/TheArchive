import {createClient,type SupabaseClient} from '@supabase/supabase-js'
import {publicBackendConfig} from '../backend/config'

export const platformV16=import.meta.env.VITE_PLATFORM_V16==='true'
export function googleClient(){
  const config=publicBackendConfig(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY)
  if(!config)return
  return createClient(config.url,config.publishableKey,{auth:{flowType:'pkce',persistSession:true,
    autoRefreshToken:true,storageKey:'greyhaven-google-v14',detectSessionInUrl:true}})
}
export async function googleLogin(api:SupabaseClient,admin=false){
  const {error}=await api.auth.signInWithOAuth({provider:'google',options:{
    redirectTo:location.origin+(admin?'/admin':'/'),queryParams:{prompt:'select_account'}}})
  if(error)throw error
}
