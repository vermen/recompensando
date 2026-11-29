import { createBrowserRouter, Navigate } from 'react-router'
import { Home } from '@/components/features/Home.tsx'
import { Login } from '@/components/features/auth/Login.tsx'
import { ActivarCuenta } from '@/components/features/auth/ActivarCuenta.tsx'

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/login', element: <Login /> },
  { path: '/activar-cuenta', element: <ActivarCuenta /> },
  { path: '*', element: <Navigate to="/" replace /> },
])
