import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { validateMockData } from '@/data/validateMockData'
import { validateServices } from '@/services/mock/validateServices'

if (import.meta.env.DEV) {
  validateServices()
}


if (import.meta.env.DEV) {
  console.table(validateMockData())
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
