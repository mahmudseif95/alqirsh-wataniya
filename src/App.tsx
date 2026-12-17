import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicSite from './pages/PublicSite'

// the admin portal (document studio, IndexedDB tools) is its own chunk, never loaded for visitors
const AdminPortal = lazy(() => import('./pages/AdminPortal'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<div className="grid min-h-screen place-items-center bg-deep" />}>
            <AdminPortal />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
