import {getMultiFactorResolver,signInWithPopup,TotpMultiFactorGenerator,type Auth,type AuthProvider,type MultiFactorError} from 'firebase/auth'

/** Players sign in directly. Accounts with a second factor must also enter their authenticator code. */
export async function googleWithTotp(auth:Auth,provider:AuthProvider){
 try{return await signInWithPopup(auth,provider)}
 catch(error){
  if((error as {code?:string}).code!=='auth/multi-factor-auth-required')throw error
  const resolver=getMultiFactorResolver(auth,error as MultiFactorError)
  const hint=resolver.hints.find(h=>h.factorId===TotpMultiFactorGenerator.FACTOR_ID)
  if(!hint)throw error
  const dialog=document.createElement('dialog')
  dialog.style.cssText='background:#101921;color:#efffff;border:1px solid #445;border-radius:18px;padding:30px;max-width:85vw;font:16px system-ui'
  dialog.innerHTML='<form><b>THEARCHIVE</b><p>Enter the 6-digit code from your authenticator app.</p>'+
   '<input aria-label="Authenticator code" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" required maxlength="6" style="font-size:22px;width:150px;color:#111;background:white">'+
   '<p role="status"></p><button style="padding:12px;background:#83edd0;color:#102020">Verify</button> '+
   '<button type="button" style="padding:12px;color:white;background:#334">Cancel</button></form>'
  document.body.append(dialog)
  dialog.showModal()
  const input=dialog.querySelector('input')!
  input.focus()
  try{
   return await new Promise<Awaited<ReturnType<typeof resolver.resolveSignIn>>>((resolve,reject)=>{
    let busy=false
    const cancel=()=>{if(!busy)reject(Object.assign(Error('Cancelled'),{code:'auth/popup-closed-by-user'}))}
    dialog.oncancel=event=>{event.preventDefault();cancel()}
    dialog.querySelector<HTMLButtonElement>('[type=button]')!.onclick=cancel
    dialog.querySelector('form')!.onsubmit=async event=>{
     event.preventDefault()
     if(busy)return
     busy=true
     try{resolve(await resolver.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(hint.uid,input.value)))}
     catch{
      dialog.querySelector('[role=status]')!.textContent='Code not accepted. Try a new code.'
      input.value=''
      input.focus()
     }finally{busy=false}
    }
   })
  }finally{dialog.remove()}
 }
}
