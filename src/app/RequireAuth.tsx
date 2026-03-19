import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../features/auth/auth.store'

export function RequireAuth() {
  const user = useAuthStore((s) => s.user)
  const authChecked = useAuthStore((s) => s.authChecked)

  if (!authChecked) {
    return (
      <div className="centeredScreen">
        <div className="spinner" />
        <div style={{ marginTop: 12 }}>Checking your session...</div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  return <Outlet />
}

