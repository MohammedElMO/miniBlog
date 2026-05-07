import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Edit2, Trash2, Check, X, Tag as TagIcon, Plus } from 'lucide-react'
import { fetchTags, createTag, renameTag, deleteTag } from '../api/tags'
import type { Tag } from '../types'
import PageHeader from '../components/ui/PageHeader'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function TagsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [newTagName, setNewTagName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Tag | null>(null)

  const { data: tags = [], isLoading } = useQuery({ queryKey: ['tags'], queryFn: fetchTags })

  const { mutate: create } = useMutation({
    mutationFn: createTag,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tags'] }); setNewTagName(''); toast.success('Tag created') },
    onError: () => toast.error('Failed to create tag'),
  })

  const { mutate: rename } = useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => renameTag(id, name),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tags'] }); setEditingId(null); toast.success('Tag renamed') },
    onError: () => toast.error('Failed to rename tag'),
  })

  const { mutate: remove } = useMutation({
    mutationFn: deleteTag,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tags'] }); setDeleteOpen(false); setToDelete(null); toast.success('Tag deleted') },
    onError: () => toast.error('Failed to delete tag'),
  })

  if (!user) return <Navigate to="/login" replace />

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTagName.trim()) return
    create(newTagName.trim())
  }

  const startEdit = (tag: Tag) => { setEditingId(tag.id); setEditName(tag.name) }

  const saveEdit = (id: number) => {
    if (!editName.trim()) { setEditingId(null); return }
    rename({ id, name: editName.trim() })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader title="Tags" description="Manage global tags" />

      <div className="page-body">
        <div style={{ maxWidth: 600, display: 'flex', flexDirection: 'column', gap: 20 }}>

          <div className="card">
            <div className="card-header">
              <span className="card-header-title"><TagIcon size={15} /> New Tag</span>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreate} style={{ display: 'flex', gap: 10 }}>
                <input
                  className="form-input"
                  value={newTagName}
                  onChange={e => setNewTagName(e.target.value)}
                  placeholder="Tag name…"
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" disabled={!newTagName.trim()}>
                  <Plus size={15} /> Add
                </button>
              </form>
            </div>
          </div>

          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tag Name</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={2}><LoadingSpinner /></td></tr>
                ) : tags.length === 0 ? (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', color: 'var(--text-light)', padding: '32px 20px' }}>
                      No tags yet. Create one above!
                    </td>
                  </tr>
                ) : (
                  tags.map(tag => (
                    <tr key={tag.id}>
                      <td>
                        {editingId === tag.id ? (
                          <input
                            className="form-input"
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            autoFocus
                            style={{ padding: '5px 10px', fontSize: 13 }}
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveEdit(tag.id)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                          />
                        ) : (
                          <span style={{ fontWeight: 500, color: 'var(--text-dark)' }}>#{tag.name}</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {editingId === tag.id ? (
                          <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                            <button className="btn-icon" onClick={() => saveEdit(tag.id)} title="Save" style={{ color: 'var(--primary)' }}>
                              <Check size={16} />
                            </button>
                            <button className="btn-icon danger" onClick={() => setEditingId(null)} title="Cancel">
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                            <button className="btn-icon" onClick={() => startEdit(tag)} title="Rename">
                              <Edit2 size={15} />
                            </button>
                            <button className="btn-icon danger" onClick={() => { setToDelete(tag); setDeleteOpen(true) }} title="Delete">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Tag"
        message={`Delete the tag "#${toDelete?.name}"? It will be removed from all posts.`}
        confirmText="Delete"
        isDanger
        onConfirm={() => toDelete && remove(toDelete.id)}
        onCancel={() => { setDeleteOpen(false); setToDelete(null) }}
      />
    </div>
  )
}
