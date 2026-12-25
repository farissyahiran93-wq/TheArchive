// Mounts Apartment 307 inside The Archive. The app runs in a shadow root so its styles and The Archive's never mix.
import { createRoot, type Root } from 'react-dom/client'
import type { Adapter } from '../../platform/integrations'
import { App } from './app/App'
import { setChapterGate, setMediaResolver, setStorage } from './app/platform'
import css from './app/styles.css?inline'
import { createSession } from './session'

const panel = 'position:absolute;inset:0;display:grid;place-items:center;background:#0b0d10;color:#e6e8eb;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px'

export const apartment307Adapter: Adapter = async ctx => {
  const session = await createSession(ctx, localStorage)
  return {
    mount(host: HTMLElement) {
      host.className = 'story-host'
      const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
      shadow.replaceChildren()
      const style = document.createElement('style')
      style.textContent = css
      const box = document.createElement('div')
      box.className = 'apt-root'
      shadow.append(style, box)
      let root: Root | null = null
      let active = true
      const show = (message: string, actions: [string, () => void][] = []) => {
        box.replaceChildren()
        const card = document.createElement('div')
        card.setAttribute('style', panel)
        const inner = document.createElement('div')
        const text = document.createElement('p')
        text.textContent = message
        inner.append(text)
        for (const [label, act] of actions) {
          const button = document.createElement('button')
          button.textContent = label
          button.setAttribute('style', 'display:block;margin:10px auto;padding:10px 18px;border-radius:10px;border:1px solid #2b3340;background:#1b2028;color:inherit;font:inherit')
          button.onclick = act
          inner.append(button)
        }
        card.append(inner)
        box.append(card)
      }
      const open = async () => {
        show('Opening Apartment 307…')
        try {
          const locked = await session.start()
          if (!active) return
          if (locked) return show('Chapter ' + locked + ' is locked for this account.', [
            ['Unlock chapter ' + locked, () => ctx.requestAccess(locked)], ['Check again', () => void open()]])
          setStorage(session.storage)
          setMediaResolver(session.resolve)
          setChapterGate(session.gate)
          box.replaceChildren()
          root = createRoot(box)
          root.render(<App />)
        } catch {
          if (active) show('Apartment 307 could not be opened. Check your connection and try again.', [['Try again', () => void open()]])
        }
      }
      const hidden = () => { if (document.visibilityState === 'hidden') void session.flush() }
      document.addEventListener('visibilitychange', hidden)
      addEventListener('pagehide', hidden)
      void open()
      return () => {
        active = false
        document.removeEventListener('visibilitychange', hidden)
        removeEventListener('pagehide', hidden)
        root?.unmount()
        setChapterGate(null)
        setMediaResolver(null)
        setStorage(null)
        session.close()
        shadow.replaceChildren()
      }
    },
  }
}
