import { useState, type ReactNode } from 'react'
import { visibleStories } from './stories'
import './library.css'

export function Library({catalog,positions={},position,open,profile,restore}:{catalog:Parameters<typeof visibleStories>[0];position?:string;positions?:Record<string,{episode:number;scene:number}>;open:(id:string)=>void;profile:ReactNode;restore?:ReactNode}) {
  const available = visibleStories(catalog)
  const firebase=import.meta.env.VITE_BACKEND==='firebase'
  const [tab,setTab] = useState(firebase&&location.pathname==='/profile'?'Profile':firebase&&location.pathname==='/my-cases'?'My Cases':'Home')
  return <main className="archive-library">
    <header><strong>THEARCHIVE</strong><nav aria-label="Platform">
      {['Home','My Cases','Profile'].map(label=><button key={label} aria-current={tab===label?'page':undefined}
        onClick={()=>{setTab(label);if(firebase)history.replaceState(null,'','/'+label.toLowerCase().replace(' ','-'))}}>{label}</button>)}
    </nav></header>
    <section key={tab}>
      <p className="archive-motto">Every Story Hides a Truth.</p>
      <h1>{tab==='Home'?'Choose Your Investigation':tab}</h1>
      {tab==='Profile'?profile:<>
        {tab==='My Cases' && !position && !available.some(s=>positions[s.id]) && <p>Begin an investigation from Home to see it here.</p>}
        {!available.length && <p>Greyhaven is currently unavailable.</p>}
        {!available.length && restore}
        {available.map(story=>{
          const saved=positions[story.id]
          const progress = story.id==='greyhaven'?position:saved?'Episode '+saved.episode+' · Scene '+saved.scene:undefined
          if (tab==='My Cases' && !progress) return null
          return <article key={story.id} className="archive-feature">
            <img src={story.cover} alt=""/>
            <div><small>{story.genre}</small><h2>{story.title}</h2>
              <p>{story.description}</p>
              <p>{story.episodes.length} episodes · {story.episodes.filter(e=>e.free).length===1?'Episode 1 free':story.episodes.filter(e=>e.free).length+' free'}</p>
              {progress && <p>{progress}</p>}
              {(story.id==='greyhaven' && restore) || <button onClick={()=>open(story.id)}>{progress?'Continue':'Begin'} Investigation <span aria-hidden="true">→</span></button>}
            </div>
          </article>
        })}
        {tab==='Home' && <div className="archive-upcoming">
          {[1,2].map(n=><article key={n}><small>Coming Soon</small><h2>New Investigation</h2></article>)}
        </div>}
      </>}
    </section>
  </main>
}
