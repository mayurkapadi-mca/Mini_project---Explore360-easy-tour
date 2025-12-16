import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Leaflet CSS (ensures map styles and default controls render correctly)
import 'leaflet/dist/leaflet.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
