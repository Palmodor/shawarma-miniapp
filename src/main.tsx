import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { inTelegram, tg } from './telegram'

async function boot() {
  if (import.meta.env.DEV && !inTelegram) {
    const { setupMock } = await import('./dev/mock')
    setupMock()
  }

  if (import.meta.env.DEV) {
    const params = new URLSearchParams(window.location.search)
    if (params.has('eruda')) {
      const eruda = await import('eruda')
      eruda.default.init()
    }
  }

  tg.ready()
  tg.expand()

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void boot()
