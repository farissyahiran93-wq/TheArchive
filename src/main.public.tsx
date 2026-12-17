import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GameEntry from './Account'

createRoot(document.getElementById('root')!).render(
  <StrictMode><GameEntry /></StrictMode>,
)
