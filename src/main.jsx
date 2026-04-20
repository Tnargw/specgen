import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import SpecGen from './Specgen'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SpecGen />
  </StrictMode>,
)
