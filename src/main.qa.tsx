import { createRoot } from 'react-dom/client'
import PrivateQA from './PrivateQA'

if (import.meta.env.MODE !== 'private-qa') {
  throw new Error('Unsafe build configuration')
}
const restart = Number(sessionStorage.getItem('gh-qa-chapter'))

createRoot(document.getElementById('root')!).render(<PrivateQA restart={restart}/>)
