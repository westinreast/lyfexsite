import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { rememberCampaign } from './lib/waitlist'
import { routeOf } from './route'
import './index.css'

rememberCampaign()
const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
// The built HTML already holds this page's text: take it over. Any other address served the same file (#/plan,
// /app/claim) is drawn fresh; public/boot.js kept the wrong page hidden until now.
if (root.firstElementChild && root.dataset.page === routeOf(window.location.pathname, window.location.hash)) {
  hydrateRoot(root, app)
} else {
  flushSync(() => createRoot(root).render(app))
}
document.documentElement.classList.remove('boot-other')
