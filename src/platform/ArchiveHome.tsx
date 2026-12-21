import { useRef, useState, type ReactNode } from 'react'
import { ArrowRight, FolderOpen, X } from 'lucide-react'
import { greyhaven } from './stories'
import './home.css'

// Only public cover metadata belongs here. The account library decides access.
export function ArchiveHome({ login, notice }: { login: ReactNode; notice?: ReactNode }) {
  const prompt = useRef<HTMLDialogElement>(null)
  const [choosing,setChoosing] = useState(false)
  return <main className="archive-front">
    <header>
      <strong><img src="/archive-mark.svg" alt="" width="34" height="34"/>THEARCHIVE</strong>
      {!choosing && login}
    </header>
    <section aria-labelledby="home-title">
      <p className="front-label">Interactive mysteries</p>
      <h1 id="home-title">Every Story Hides a Truth.</h1>
      {!choosing && notice}
      <article>
        <img src={greyhaven.cover} alt="" fetchPriority="high"/>
        <div>
          <span className="front-label"><FolderOpen size={18} aria-hidden="true"/> Case 01</span>
          <h2>{greyhaven.title}</h2>
          <p>{greyhaven.description}</p>
          <p className="front-info">{greyhaven.episodes.length} episodes <span>·</span> Episode 1 free</p>
          <button className="front-play" onClick={()=>{setChoosing(true); prompt.current?.showModal()}}>Play Greyhaven <ArrowRight size={19} aria-hidden="true"/></button>
        </div>
      </article>
    </section>
    <dialog ref={prompt} aria-labelledby="story-sign-in" onClose={()=>setChoosing(false)}>
      <button className="front-close" aria-label="Close" onClick={()=>prompt.current?.close()}><X aria-hidden="true"/></button>
      <span className="front-label">TheArchive · Case 01</span>
      <h2 id="story-sign-in">Greyhaven</h2>
      <p>Sign in to start Episode 1 or continue your investigation.</p>
      {choosing && login}
      {choosing && notice}
    </dialog>
  </main>
}
