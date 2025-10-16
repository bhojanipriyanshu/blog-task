import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider.jsx'

export default function PrivateRoute() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <div>Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
