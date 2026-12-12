import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GameEntry from './GameEntry'

createRoot(document.getElementById('root')!).render(
  <StrictMode><GameEntry /></StrictMode>,
)
