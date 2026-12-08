import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted Google Fonts (bundled by Vite, no request to Google at runtime)
import '@fontsource-variable/nunito'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
