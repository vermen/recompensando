import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './index.css'
import { router } from './router.tsx'
import { AuthSessionProvider } from './hooks/useAuthSession.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthSessionProvider>
      <RouterProvider router={router} />
    </AuthSessionProvider>
  </StrictMode>,
)
