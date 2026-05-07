import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { Trash2, Users as UsersIcon } from 'lucide-react'
import toast from 'react-hot-toast'

interface UserItem {
  id: number
  username: string
  email: string
  createdAt: string
}

export default function UserList() {
  const { user } = useAuth()
  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/users').then(r => setUsers(r.data)).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete your account? This cannot be undone.')) return
    await api.delete(`/users/${id}`)
    setUsers(users.filter(u => u.id !== id))
    toast.success('User deleted')
  }

  return (
    <>
      <div className="top-bar">
        <div className="page-info">
          <h1>Users</h1>
          <p>Community members</p>
        </div>
      </div>

      <div className="page-body">
        {loading ? (
          <div className="card"><div className="empty-state"><div className="loader" /></div></div>
        ) : users.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <UsersIcon size={36} />
              <div className="empty-title">No users yet</div>
              <div className="empty-text">Be the first to join!</div>
              <Link to="/register" className="btn btn-primary">Register Now</Link>
            </div>
          </div>
        ) : (
          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Member Since</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <Link to={`/profile/${u.id}`} className="table-user">
                        <div className="avatar-sm">{u.username[0].toUpperCase()}</div>
                        <span className="name">{u.username}</span>
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ color: 'var(--text-light)', fontSize: '12.5px' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {user?.id === u.id && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
