import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

function Login() {
  return <main className="min-h-screen bg-ink text-cream">Iniciar sesión</main>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Login />
  </StrictMode>,
)
