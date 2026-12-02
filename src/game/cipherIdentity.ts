import type { GameSave } from './types'

export const cipherAliasReceipt = 'TA-S04-CIPHER-ALIAS'
export function cipherName(save:GameSave) {
  if(save.deliveredEvents.includes('TA-S37-IDENTITY'))return 'Adrian Ellis'
  const scene=save.masterScene04
  if(save.deliveredEvents.includes(cipherAliasReceipt)||save.chapter3||save.chapter4||
    scene?.revision!=='v10'&&(scene?.complete||save.masterScene05?.complete)||scene?.revision==='v10'&&scene.status!=='conversation')return 'Cipher'
  return 'Unknown Sender'
}
export function cipherAvatar(save:GameSave) {
  const name=cipherName(save)
  return name==='Cipher'?'cipher':name==='Adrian Ellis'?'adrian':'unknown'
}
