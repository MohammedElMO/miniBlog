import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { ArrowLeft, Pencil, Trash2, Send, MessageCircle, Heart, Smile, Flame, ThumbsUp, Video } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../components/ui/PageHeader'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import TagChip from '../components/ui/TagChip'
import type { Comment, Post } from '../types'

const REACTIONS = [
  { type: 'LIKE', icon: ThumbsUp, label: 'Like' },
  { type: 'LOVE', icon: Heart, label: 'Love' },
  { type: 'HAHA', icon: Smile, label: 'Haha' },
  { type: 'ANGRY', icon: Flame, label: 'Angry' },
] as const

export default function PostDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentText, setCommentText] = useState('')
  const [reactions, setReactions] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletePostOpen, setDeletePostOpen] = useState(false)
  const [deleteCommentId, setDeleteCommentId] = useState<number | null>(null)

  const load = async () => {
    try {
      const [postRes, commentsRes, reactionsRes] = await Promise.allSettled([
        api.get(`/posts/${id}`),
        api.get(`/comments/post/${id}`),
        api.get(`/posts/${id}/reactions`),
      ])
      if (postRes.status === 'fulfilled') setPost(postRes.value.data)
      else { toast.error('Post not found'); navigate('/posts'); return }
      if (commentsRes.status === 'fulfilled') setComments(commentsRes.value.data)
      if (reactionsRes.status === 'fulfilled') setReactions(reactionsRes.value.data.counts || {})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const isOwner = user != null && post != null && user.id === post.author?.id

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || !user) return
    setSubmitting(true)
    try {
      await api.post('/comments', { content: commentText.trim(), postId: Number(id), authorId: user.id })
      setCommentText('')
      const res = await api.get(`/comments/post/${id}`)
      setComments(res.data)
      toast.success('Comment posted')
    } catch {
      toast.error('Failed to post comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteComment = async () => {
    if (deleteCommentId === null) return
    try {
      await api.delete(`/comments/${deleteCommentId}`)
      setComments(prev => prev.filter(c => c.id !== deleteCommentId))
      toast.success('Comment deleted')
    } catch {
      toast.error('Failed to delete comment')
    } finally {
      setDeleteCommentId(null)
    }
  }

  const handleReaction = async (type: string) => {
    if (!user) { toast.error('Login to react'); return }
    try {
      const res = await api.post(`/posts/${id}/reactions`, { type })
      setReactions(res.data.counts || {})
    } catch {
      toast.error('Failed to react')
    }
  }

  const handleDeletePost = async () => {
    try {
      await api.delete(`/posts/${id}`)
      toast.success('Post deleted')
      navigate('/posts')
    } catch {
      toast.error('Failed to delete post')
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader title="Loading…" actions={
        <Link to="/posts" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> Back</Link>
      } />
      <div className="page-body"><div className="card"><LoadingSpinner /></div></div>
    </div>
  )

  if (!post) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader
        title={post.postType === 'VIDEO' ? 'Video Post' : 'Article'}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {isOwner && (
              <>
                <Link to={`/posts/${post.id}/edit`} className="btn btn-outline btn-sm">
                  <Pencil size={14} /> Edit
                </Link>
                <button className="btn btn-danger btn-sm" onClick={() => setDeletePostOpen(true)}>
                  <Trash2 size={14} /> Delete
                </button>
              </>
            )}
            <Link to="/posts" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> Back</Link>
          </div>
        }
      />

      <div className="page-body">
        <div style={{ maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 20 }}>

          <div className="card">
            <div className="card-body" style={{ padding: '28px 32px' }}>
              <h1 className="article-title">{post.title}</h1>

              <div className="article-meta">
                <div className="meta-avatar">
                  {(post.author?.username?.[0] ?? '?').toUpperCase()}
                </div>
                <div>
                  <Link to={`/profile/${post.author?.id}`} className="meta-author">
                    {post.author?.username ?? 'Unknown'}
                  </Link>
                  <p className="meta-date">
                    {new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                {post.postType === 'VIDEO' && (
                  <span className="badge badge-video" style={{ marginLeft: 'auto' }}>
                    <Video size={11} /> Video
                  </span>
                )}
              </div>

              {post.postType === 'VIDEO' && post.url && (
                <div className="video-embed">
                  <iframe src={post.url} title={post.title} allowFullScreen />
                </div>
              )}

              <div className="article-content">{post.content}</div>

              {post.tags?.length > 0 && (
                <div className="post-tags" style={{ marginTop: 20 }}>
                  {post.tags.map(t => <TagChip key={t.id} label={t.name} />)}
                </div>
              )}

              <div className="reaction-bar">
                {REACTIONS.map(({ type, icon: Icon, label }) => {
                  const count = reactions[type] || 0
                  return (
                    <button
                      key={type}
                      className={`reaction-btn${count > 0 ? ' active' : ''}`}
                      onClick={() => handleReaction(type)}
                      title={label}
                    >
                      <Icon size={14} />
                      {count > 0 && <span>{count}</span>}
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-header-title">
                <MessageCircle size={16} />
                Comments
                <span className="count-pill">{comments.length}</span>
              </span>
            </div>

            <div className="comment-list">
              {comments.length === 0 ? (
                <p className="no-comments">No comments yet. Be the first!</p>
              ) : (
                comments.map(c => (
                  <div key={c.id} className="comment-item">
                    <div className="comment-avatar">
                      {(c.authorName?.[0] ?? '?').toUpperCase()}
                    </div>
                    <div className="comment-content">
                      <div className="comment-header">
                        <div>
                          <span className="comment-author">{c.authorName ?? 'Anonymous'}</span>
                          <span className="comment-time">· {new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                        {user?.id === c.authorId && (
                          <button className="btn-icon danger" onClick={() => setDeleteCommentId(c.id)} title="Delete comment">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                      <p className="comment-text">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="comment-form">
              {user ? (
                <form onSubmit={handleComment}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 10 }}>Write a comment</p>
                  <textarea
                    className="form-input"
                    rows={3}
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder="Share your thoughts…"
                    style={{ marginBottom: 10 }}
                    required
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                    <Send size={14} />
                    {submitting ? 'Posting…' : 'Post Comment'}
                  </button>
                </form>
              ) : (
                <p className="auth-prompt">
                  <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to join the conversation.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deletePostOpen}
        title="Delete Post"
        message="This will permanently delete the post and all its comments. This action cannot be undone."
        confirmText="Delete"
        isDanger
        onConfirm={handleDeletePost}
        onCancel={() => setDeletePostOpen(false)}
      />

      <ConfirmDialog
        open={deleteCommentId !== null}
        title="Delete Comment"
        message="Are you sure you want to delete this comment?"
        confirmText="Delete"
        isDanger
        onConfirm={handleDeleteComment}
        onCancel={() => setDeleteCommentId(null)}
      />
    </div>
  )
}
