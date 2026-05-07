import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { ArrowLeft, Pencil, Trash2, Send, MessageCircle, Heart, Smile, Flame, ThumbsUp, Video } from 'lucide-react'
import toast from 'react-hot-toast'

const REACTION_MAP: Record<string, { icon: typeof Heart }> = {
  LIKE: { icon: ThumbsUp },
  LOVE: { icon: Heart },
  HAHA: { icon: Smile },
  ANGRY: { icon: Flame },
}

export default function PostDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [commentText, setCommentText] = useState('')
  const [reactions, setReactions] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const postRes = await api.get(`/posts/${id}`)
      setPost(postRes.data)

      const [commentsRes, reactionsRes] = await Promise.allSettled([
        api.get(`/comments/post/${id}`),
        api.get(`/posts/${id}/reactions`),
      ])
      if (commentsRes.status === 'fulfilled') setComments(commentsRes.value.data)
      if (reactionsRes.status === 'fulfilled') setReactions(reactionsRes.value.data.counts || {})
    } catch {
      toast.error('Failed to load post')
      navigate('/posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const isOwner = user != null && post != null && user.id === post.authorId

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    try {
      await api.post('/comments', { content: commentText, post: { id: Number(id) }, author: { id: user!.id } })
      setCommentText('')
      const res = await api.get(`/comments/post/${id}`)
      setComments(res.data)
      toast.success('Comment posted')
    } catch {
      toast.error('Failed to post comment')
    }
  }

  const handleDeleteComment = async (cId: number) => {
    if (!confirm('Delete this comment?')) return
    await api.delete(`/comments/${cId}`)
    setComments(comments.filter(c => c.id !== cId))
    toast.success('Comment deleted')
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

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return
    try {
      await api.delete(`/posts/${id}`)
      toast.success('Post deleted')
      navigate('/posts')
    } catch {
      toast.error('Failed to delete post')
    }
  }

  if (loading) return <div className="page-body"><div className="card"><div className="empty-state"><div className="loader" /></div></div></div>

  return (
    <>
      <div className="top-bar">
        <div className="page-info">
          <h1>Article</h1>
          <p>Reading post details</p>
        </div>
        <div className="top-bar-actions">
          <Link to="/posts" className="btn btn-outline"><ArrowLeft size={15} /> Back</Link>
        </div>
      </div>

      <div className="page-body">
        <div className="article-wrap">
          <div className="card article-card">
            <div className="card-body" style={{ padding: '28px 24px' }}>
              <h1 className="article-title">{post.title}</h1>
              <div className="article-meta">
                <div className="avatar-circle">{post.authorName?.[0]?.toUpperCase() ?? '?'}</div>
                <div className="meta-text">
                  <Link to={`/profile/${post.authorId}`} className="author-name">{post.authorName ?? 'Unknown'}</Link>
                  <div className="article-date">{new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>
                {post.postType === 'VIDEO' && <span className="type-badge video"><Video size={12} /> Video</span>}
              </div>

              {post.postType === 'VIDEO' && post.url && (
                <div className="video-embed">
                  <iframe src={post.url} title={post.title} allowFullScreen />
                </div>
              )}

              <div className="article-body">
                <p>{post.content}</p>
              </div>

              {post.tags?.length > 0 && (
                <div className="tag-row" style={{ marginTop: 16 }}>
                  {post.tags.map((t: any) => <span key={t.id} className="tag-chip">{t.name}</span>)}
                </div>
              )}

              <div className="reaction-bar">
                {Object.entries(REACTION_MAP).map(([type, { icon: Icon }]) => (
                  <button
                    key={type}
                    className={`reaction-btn ${(reactions[type] || 0) > 0 ? 'has-count' : ''}`}
                    onClick={() => handleReaction(type)}
                  >
                    <Icon size={16} />
                    <span>{reactions[type] || 0}</span>
                  </button>
                ))}
              </div>

              {isOwner && (
                <div className="article-actions">
                  <Link to={`/posts/${post.id}/edit`} className="btn btn-outline btn-sm"><Pencil size={14} /> Edit</Link>
                  <button className="btn btn-danger btn-sm" onClick={handleDelete}><Trash2 size={14} /> Delete</button>
                </div>
              )}
            </div>
          </div>

          <div className="card comments-section">
            <div className="card-header">
              <h3><MessageCircle size={16} /> Comments <span className="count-badge">{comments.length}</span></h3>
            </div>
            <div className="card-body">
              {comments.length > 0 ? comments.map(c => (
                <div className="comment-item" key={c.id}>
                  <div className="avatar-sm">{c.authorName?.[0]?.toUpperCase() ?? '?'}</div>
                  <div className="comment-body">
                    <div className="comment-top">
                      <div>
                        <span className="comment-author">{c.authorName ?? 'Anonymous'}</span>
                        <span className="comment-time"> · {new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                      {user?.id === c.authorId && (
                        <button className="btn btn-ghost btn-sm act-danger" onClick={() => handleDeleteComment(c.id)}>
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p className="comment-text">{c.content}</p>
                  </div>
                </div>
              )) : (
                <p className="empty-comments">No comments yet. Be the first!</p>
              )}

              {user ? (
                <form className="comment-form" onSubmit={handleComment}>
                  <h4>Write a comment</h4>
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    placeholder="Share your thoughts..."
                    required
                  />
                  <button type="submit" className="btn btn-primary btn-sm"><Send size={14} /> Post Comment</button>
                </form>
              ) : (
                <p className="auth-prompt">
                  <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to comment.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
