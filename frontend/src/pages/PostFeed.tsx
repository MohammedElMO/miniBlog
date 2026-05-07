import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2, Calendar, Plus, Video, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../components/ui/PageHeader'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import TagChip from '../components/ui/TagChip'
import { fetchPosts, deletePost } from '../api/posts'

function Avatar({ name, src }: { name?: string; src?: string }) {
  if (src) return <img src={src} alt={name} />
  return <>{(name?.[0] ?? '?').toUpperCase()}</>
}

export default function PostFeed() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toDelete, setToDelete] = useState<number | null>(null)

  const { data: posts = [], isLoading } = useQuery({ queryKey: ['posts'], queryFn: fetchPosts })

  const { mutate: remove } = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      setDeleteOpen(false)
      setToDelete(null)
      toast.success('Post deleted')
    },
    onError: () => toast.error('Failed to delete post'),
  })

  const confirmDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault()
    e.stopPropagation()
    setToDelete(id)
    setDeleteOpen(true)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader
        title="Blog Posts"
        description="Latest articles from the community"
        actions={
          user ? (
            <Link to="/posts/new" className="btn btn-primary btn-sm">
              <Plus size={15} /> New Post
            </Link>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm">Login to post</Link>
          )
        }
      />

      <div className="page-body">
        {isLoading ? (
          <div className="card"><LoadingSpinner /></div>
        ) : posts.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <FileText size={44} />
              <p className="empty-title">No posts yet</p>
              <p className="empty-text">Be the first to share something with the community.</p>
              {user && (
                <Link to="/posts/new" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Write a post
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="post-list">
            {posts.map(post => (
              <Link key={post.id} to={`/posts/${post.id}`} className="post-item" style={{ textDecoration: 'none' }}>
                <div className="post-avatar">
                  <Avatar name={post.author?.username} />
                </div>

                <div className="post-body">
                  <div className="post-title">{post.title}</div>
                  {post.content && <div className="post-excerpt">{post.content}</div>}

                  <div className="post-meta">
                    <span className="post-meta-item" style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
                      {post.author?.username ?? 'Unknown'}
                    </span>
                    <span style={{ color: 'var(--border)' }}>·</span>
                    <span className="post-meta-item">
                      <Calendar size={11} />
                      {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span style={{ color: 'var(--border)' }}>·</span>
                    {post.postType === 'VIDEO' ? (
                      <span className="badge badge-video"><Video size={10} />Video</span>
                    ) : (
                      <span className="badge badge-article"><FileText size={10} />Article</span>
                    )}
                  </div>

                  {post.tags?.length > 0 && (
                    <div className="post-tags">
                      {post.tags.map(t => <TagChip key={t.id} label={t.name} />)}
                    </div>
                  )}
                </div>

                {user?.id === post.author?.id && (
                  <div className="post-side" onClick={e => e.preventDefault()}>
                    <button
                      className="btn-icon"
                      onClick={e => { e.preventDefault(); e.stopPropagation(); navigate(`/posts/${post.id}/edit`) }}
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="btn-icon danger"
                      onClick={e => confirmDelete(e, post.id)}
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Post"
        message="This will permanently delete the post and all its comments. This action cannot be undone."
        confirmText="Delete"
        isDanger
        onConfirm={() => toDelete && remove(toDelete)}
        onCancel={() => { setDeleteOpen(false); setToDelete(null) }}
      />
    </div>
  )
}
