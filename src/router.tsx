import { createBrowserRouter, Navigate } from 'react-router'
import { Home } from '@/components/features/Home.tsx'
import { Login } from '@/components/features/auth/Login.tsx'
import { ActivarCuenta } from '@/components/features/auth/ActivarCuenta.tsx'
import {
  RedirectIfAuthenticated,
  RequireSession,
} from '@/components/features/auth/RouteGuards.tsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <RequireSession>
        <Home />
      </RequireSession>
    ),
  },
  {
    path: '/login',
    element: (
      <RedirectIfAuthenticated>
        <Login />
      </RedirectIfAuthenticated>
    ),
  },
  { path: '/activar-cuenta', element: <ActivarCuenta /> },
  { path: '*', element: <Navigate to="/" replace /> },
])
