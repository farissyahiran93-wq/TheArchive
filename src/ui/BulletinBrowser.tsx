import { ArrowLeft } from 'lucide-react'
import { bulletin } from '../content/bulletin'
import { formatStoryDay, storyDay, type StoryDate } from '../game/storyDate'
import './public-story.css'

export function BulletinLink({ date, open }: { date: StoryDate; open: () => void }) {
  const publication = storyDay(date, -3)
  return <button type="button" className="public-link-card bulletin-link" onClick={open} aria-label="Read article">
    <img src={bulletin.photo} alt="Daniel Mercer" />
    <span>
      <small>GREYHAVEN BULLETIN</small>
      <strong>{bulletin.title}</strong>
      <span>{bulletin.deck}</span>
      <small>By {bulletin.byline} · <time dateTime={publication}>{formatStoryDay(publication)}</time></small>
    </span>
  </button>
}

export function BulletinBrowser({ date, close }: { date: StoryDate; close: () => void }) {
  const publication = storyDay(date, -3)
  return <section className="public-browser bulletin-browser" aria-label="Greyhaven Bulletin public article">
    <header className="opening-chat-header">
      <button className="icon-button bare" aria-label="Close article" onClick={close}><ArrowLeft size={21}/></button>
      <div><strong>Browser</strong><small>greyhaven-bulletin</small></div>
    </header>
    <div className="public-article-scroll">
      <article className="public-story-article">
        <p className="publication-masthead">GREYHAVEN BULLETIN</p>
        <small>LOCAL NEWS · MISSING PERSONS</small>
        <h1>{bulletin.title}</h1>
        <p className="public-deck">{bulletin.deck}</p>
        <div>By {bulletin.byline}</div>
        <div className="public-dates">Published <time dateTime={publication}>{formatStoryDay(publication)}</time></div>
        <figure>
          <img src={bulletin.photo} alt="Daniel Mercer" />
          <figcaption>{bulletin.caption}</figcaption>
        </figure>
        {bulletin.body.map(({ kind, text }, index) => kind === 'heading' ? <h2 key={index}>{text}</h2>
          : kind === 'quote' ? <blockquote key={index}>{text}</blockquote> : <p key={index}>{text}</p>)}
        <footer><strong>{bulletin.byline}</strong><div>Journalist · Greyhaven Bulletin</div>
          <small>© {publication.slice(0,4)} Greyhaven Bulletin. All rights reserved.</small>
        </footer>
      </article>
    </div>
  </section>
}
