import RoleBadge from './RoleBadge.jsx'
import './AdminUsersTable.css'

export default function AdminUsersTable({ users = [], onRoleChange, onDelete }) {
  return (
    <div className="admin-table">
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.username || '-'}</td>
              <td>{u.email}</td>
              <td>
                <div className="flex items-center gap-2">
                  <RoleBadge role={u.role} />
                  <select
                    className="role-select"
                    value={u.role}
                    onChange={(e) => onRoleChange(u._id, e.target.value)}
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </td>
              <td>
                <button className="btn danger" onClick={() => onDelete(u._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
