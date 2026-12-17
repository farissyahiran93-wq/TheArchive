import { lazy, Suspense } from 'react'

const AdminApp = lazy(()=>import('./AdminApp'))

export function AdminEntry() {
  return <Suspense fallback={<p>Opening administration…</p>}><AdminApp/></Suspense>
}
