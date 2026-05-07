import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { Trash2, Users as UsersIcon, UserCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../components/ui/PageHeader'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import type { UserItem } from '../types'

export default function UserList() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toDelete, setToDelete] = useState<number | null>(null)

  const { data: users = [], isLoading } = useQuery<UserItem[]>({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/users')).data,
  })

  const { mutate: removeUser } = useMutation({
    mutationFn: async (id: number) => { await api.delete(`/users/${id}`) },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setDeleteOpen(false)
      setToDelete(null)
      toast.success('Account deleted')
    },
    onError: () => toast.error('Failed to delete account'),
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader title="Members" description="Community members" />

      <div className="page-body">
        {isLoading ? (
          <div className="card"><LoadingSpinner /></div>
        ) : users.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <UsersIcon size={44} />
              <p className="empty-title">No members yet</p>
              <p className="empty-text">Be the first to join!</p>
              <Link to="/register" className="btn btn-primary btn-sm">Register Now</Link>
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
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <Link to={`/profile/${u.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%',
                          background: 'var(--primary-light)', color: 'var(--primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 600, fontSize: 13, flexShrink: 0,
                        }}>
                          {u.username[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>{u.username}</span>
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                        <Link to={`/profile/${u.id}`} className="btn btn-ghost btn-sm">
                          <UserCircle size={14} /> View
                        </Link>
                        {user?.id === u.id && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => { setToDelete(u.id); setDeleteOpen(true) }}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Account"
        message="This will permanently delete your account and all your posts. This action cannot be undone."
        confirmText="Delete Account"
        isDanger
        onConfirm={() => toDelete && removeUser(toDelete)}
        onCancel={() => { setDeleteOpen(false); setToDelete(null) }}
      />
    </div>
  )
}
