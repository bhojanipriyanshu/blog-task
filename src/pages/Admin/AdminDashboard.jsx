import { useEffect, useState } from 'react'
import { listUsers, setUserRole, deleteUser, createAdmin } from '../../services/users.js'
import AdminUsersTable from '../../components/Admin/AdminUsersTable.jsx'
import './AdminDashboard.css'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)

  const fetchUsers = () => {
    setLoading(true)
    setError('')
    listUsers()
      .then((res) => setUsers(Array.isArray(res?.items) ? res.items : []))
      .catch((e) => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const onRoleChange = async (id, role) => {
    await setUserRole(id, role)
    fetchUsers()
  }
  const onDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    await deleteUser(id)
    fetchUsers()
  }

  const onCreateAdmin = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      await createAdmin({ email, password })
      setEmail('')
      setPassword('')
      fetchUsers()
    } catch (e) {
      alert(e.response?.data?.message || e.message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="admin">
      <h1 className="title">Admin Dashboard</h1>
      {error && <div className="error">{error}</div>}

      <section className="panel">
        <h2 className="subtitle">Users</h2>
        {loading ? (
          <div className="muted">Loading users...</div>
        ) : (
          <AdminUsersTable users={users} onRoleChange={onRoleChange} onDelete={onDelete} />
        )}
      </section>

      <section className="panel">
        <h2 className="subtitle">Create Admin</h2>
        <form className="create-admin" onSubmit={onCreateAdmin}>
          <input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="btn primary" disabled={creating}>
            {creating ? 'Creating...' : 'Create'}
          </button>
        </form>
      </section>
    </div>
  )
}
