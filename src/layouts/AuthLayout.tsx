import { Navigate, Outlet } from 'react-router-dom'

import { useAuthStore } from '@/stores/authStore'

export default function AuthLayout() {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  )

  const user = useAuthStore((state) => state.user)

  if (isAuthenticated && user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <main className="min-h-dvh bg-background">
      <Outlet />
    </main>
  )
}