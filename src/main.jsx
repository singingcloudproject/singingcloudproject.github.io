import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LazyMotion, MotionConfig } from 'framer-motion'
import App from './App.jsx'
import './index.css'
import { initAnalytics } from './lib/analytics.js'

initAnalytics()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* "user": follows the visitor's reduce-motion setting everywhere */}
      <MotionConfig reducedMotion="user">
        <LazyMotion features={() => import('./lib/motion-features.js').then((r) => r.default)}>
          <App />
        </LazyMotion>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
