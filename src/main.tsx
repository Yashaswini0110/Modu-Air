import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './ab/premium.css'
import App from './App.tsx'
import { AB_EXPERIMENT, isPremium } from './ab/variant'
import { gtag } from './services/analytics'
import { initPostHog } from './services/posthogClient'

initPostHog()

if (isPremium) {
  document.documentElement.dataset.ab = 'premium'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#ffffff')
  gtag('set', 'user_properties', {
    ab_experiment: AB_EXPERIMENT,
    ab_variant: 'premium',
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
