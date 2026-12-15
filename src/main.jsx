import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/opsz' // the desk around the book
/* The book's three voices (see planner.css):
 * printed, the book's own words: IM Fell, cut in the 1680s, with the ink spread of real type
 * typed, dates, numbers and labels: Courier Prime
 * written, everything you write: Kalam, a pen hand that also writes Devanagari */
import '@fontsource/im-fell-english/400.css'
import '@fontsource/im-fell-english/400-italic.css'
import '@fontsource/im-fell-english-sc/400.css'
import '@fontsource/courier-prime/400.css'
import '@fontsource/courier-prime/700.css'
import '@fontsource/kalam/300.css'
import '@fontsource/kalam/400.css'
import '@fontsource/kalam/700.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
