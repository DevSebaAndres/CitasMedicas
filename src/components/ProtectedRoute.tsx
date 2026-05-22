import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

interface ProtectedRouteProps {
  allowedRoles: string[]
  redirectPath?: string
}

export function ProtectedRoute({ allowedRoles, redirectPath = '/dashboard' }: ProtectedRouteProps) {
  const { user } = useAuthStore()

  if (!user) {
    return <Navigate to="/" replace />
  }

  if (!allowedRoles.includes(user.rol)) {
    // Si no tiene permiso, lo mandamos al dashboard
    return <Navigate to={redirectPath} replace />
  }

  return <Outlet />
}
