import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider.jsx'

export default function RoleGuard({ roles = [] }) {
  const { user, status } = useAuth()

  if (status === 'loading') return <div>Loading...</div>
  if (!user) return <Navigate to="/login" replace />

  if (!roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
