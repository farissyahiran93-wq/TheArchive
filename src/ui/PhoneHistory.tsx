import { Phone } from 'lucide-react'
import { phoneHistory } from '../game/phoneHistory'
import { useGameStore } from '../game/store'
import { useCaseNavigation } from './CaseNavigation'
import { CharacterAvatar } from './CharacterAvatar'
import { Chapter3Voice } from './Chapter3Voice'
import './phone-history.css'

export function PhoneHistory(){
 const save=useGameStore(state=>state.save)
 const history=phoneHistory(save)
 const nav=useCaseNavigation()
 return <section aria-label="Recent calls"><p className="section-caption">RECENT CALLS</p>{history.length===0?<div className="empty-card"><Phone size={30}/><h2>No calls yet</h2><p>Calls appear when a conversation actually becomes available.</p></div>:history.map(item=><article className="call-history-entry" key={item.id}>
  <button className="contact-entry" onClick={()=>nav.openCallThread(item.thread)} aria-label={'Open '+item.name+' conversation'}><CharacterAvatar character={item.character} fallback="?" className="contact-avatar"/><span><strong>{item.name}</strong><small>{item.label} · {item.scene}</small></span></button>
  {item.voice&&(item.voice==='daniel'||item.record)&&<details><summary>Recording</summary><Chapter3Voice who={item.voice} record={item.record} showTimestamp={false}/></details>}
 </article>)}</section>
}
