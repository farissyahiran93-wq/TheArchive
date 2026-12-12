import { cipherAvatar, cipherName } from '../game/cipherIdentity'
import { useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'

export function UnknownTypingBubble() {
  const save=useGameStore(s=>s.save)
  const useIdentity=(save.masterScene04?.revision==='v10'||save.masterScene04?.revision==='v13')||!!save.chapter3
  return <div className="opening-v4-typing unknown-typing" role="status" aria-label={(useIdentity?cipherName(save):'Unknown')+' is typing'}>
    <CharacterAvatar character={useIdentity?cipherAvatar(save):'unknown'} className="message-avatar" />
    <span className="typing-dots" aria-hidden="true"><i /><i /><i /></span>
  </div>
}
