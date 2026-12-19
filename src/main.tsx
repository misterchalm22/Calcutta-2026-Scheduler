import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'

const App = /^\/2027(?:\/|$)/.test(window.location.pathname)
    ? lazy(() => import('./ladder2027/DeskApp'))
    : lazy(() => import('./App'));

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Suspense fallback={<p aria-live="polite">Loading / Chargement…</p>}><App /></Suspense>
    </StrictMode>,
)
