import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Clear stale cache from old API versions
const CACHE_VERSION = '3';
if (localStorage.getItem('pitchiq_cv') !== CACHE_VERSION) {
  Object.keys(localStorage)
    .filter(k => k.startsWith('pitchiq_'))
    .forEach(k => localStorage.removeItem(k));
  localStorage.setItem('pitchiq_cv', CACHE_VERSION);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
