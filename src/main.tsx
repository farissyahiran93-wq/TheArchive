import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './GameEntry.tsx'
import './ui/main-menu-private.css'

import { AdminEntry } from './admin/AdminEntry'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.pathname.replace(/\/$/, '') === '/admin' ? <AdminEntry/> : <App />}
  </StrictMode>,
)
