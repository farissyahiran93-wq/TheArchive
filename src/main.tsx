import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './GameEntry.tsx'
import './ui/main-menu-private.css'

const AdminApp = lazy(() => import('./admin/AdminApp'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.pathname.replace(/\/$/, '') === '/admin' ? <Suspense fallback={<p>Opening administration…</p>}><AdminApp /></Suspense> : <App />}
  </StrictMode>,
)
