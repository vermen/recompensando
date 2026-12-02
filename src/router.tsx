import { createBrowserRouter, Navigate } from 'react-router'
import { Home } from '@/components/features/Home.tsx'
import { GoodActionsPage } from '@/components/features/good-actions/GoodActionsPage.tsx'
import { ParticipantsPage } from '@/components/features/participants/ParticipantsPage.tsx'
import { PlaceholderPage } from '@/components/features/PlaceholderPage.tsx'
import { Login } from '@/components/features/auth/Login.tsx'
import { ActivarCuenta } from '@/components/features/auth/ActivarCuenta.tsx'
import { AppLayout } from '@/components/layout/AppLayout.tsx'
import {
  RedirectIfAuthenticated,
  RequireAdmin,
  RequireSession,
} from '@/components/features/auth/RouteGuards.tsx'

export const router = createBrowserRouter([
  {
    element: (
      <RequireSession>
        <AppLayout />
      </RequireSession>
    ),
    children: [
      { path: '/', element: <Home /> },
      {
        path: '/buenas-acciones',
        element: (
          <RequireAdmin>
            <GoodActionsPage />
          </RequireAdmin>
        ),
      },
      {
        path: '/participantes',
        element: (
          <RequireAdmin>
            <ParticipantsPage />
          </RequireAdmin>
        ),
      },
      { path: '/usuarios', element: <PlaceholderPage title="Usuarios" /> },
    ],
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
