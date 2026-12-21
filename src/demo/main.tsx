import '@fontsource-variable/geist'
import './styles/tokens.css'
import './styles/base.css'
import './styles/buttons.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.js'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
