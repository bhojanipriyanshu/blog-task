import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'
import './Header.css'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isMineTab =
    location.pathname === '/' && new URLSearchParams(location.search).get('tab') === 'mine'
  const isHomeOnly = location.pathname === '/' && !isMineTab

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        <Link to="/" className="logo">
          Blog
        </Link>
        <nav className="nav">
          <NavLink to="/" className={() => (isHomeOnly ? 'nav-link active' : 'nav-link')}>
            Home
          </NavLink>
          {user && (
            <NavLink
              to="/create"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              New Blog
            </NavLink>
          )}
          {user && (
            <NavLink
              to={{ pathname: '/', search: '?tab=mine' }}
              className={() => (isMineTab ? 'nav-link active' : 'nav-link')}
            >
              My Blogs
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Admin
            </NavLink>
          )}
        </nav>
        <div className="actions">
          {!user ? (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className={({ isActive }) => (isActive ? 'btn primary' : 'btn')}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => (isActive ? 'btn secondary' : 'btn')}
              >
                Register
              </NavLink>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="user-badge">{user.username || user.email}</span>
              <button className="btn danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
