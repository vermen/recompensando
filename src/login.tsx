import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Login } from '@/components/features/Login.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Login />
  </StrictMode>,
)
