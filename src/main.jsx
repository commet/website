import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { pageOf } from './pages.js'

const root = document.getElementById('root')
const english = document.documentElement.classList.contains('is-en')
const here = pageOf(window.location.pathname).path
const baked = new URL(document.querySelector('link[rel="canonical"]').href).pathname
const app = (
  <StrictMode>
    <App pathname={window.location.pathname} />
  </StrictMode>
)
document.documentElement.classList.remove('is-en')
// 빌드할 때 넣어 둔 화면은 한국어다. 같은 쪽을 한국어로 볼 때만 이어받고, 아니면 새로 그린다.
if (root.firstChild && !english && here === baked) hydrateRoot(root, app)
else createRoot(root).render(app)
