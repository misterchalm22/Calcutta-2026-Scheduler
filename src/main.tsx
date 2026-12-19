import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'

const is2027 = /^\/2027(?:\/|$)/.test(window.location.pathname);
if (is2027) document.title = '2027 Calcutta Scheduler | BDCC';

const App = is2027
    ? lazy(() => import('./ladder2027/DeskApp'))
    : lazy(() => import('./App'));

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Suspense fallback={<p aria-live="polite">Loading / Chargement…</p>}><App /></Suspense>
    </StrictMode>,
)
