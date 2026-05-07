import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { Eye, Pencil, Trash2, Calendar, User, Plus, Video, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

interface Post {
  id: number
  title: string
  content: string
  createdAt: string
  authorId: number
  authorName: string
  postType: string
  tags: { id: number; name: string }[]
  url?: string
}

export default function PostFeed() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/posts').then(r => setPosts(r.data)).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this post?')) return
    await api.delete(`/posts/${id}`)
    setPosts(posts.filter(p => p.id !== id))
    toast.success('Post deleted')
  }

  return (
    <>
      <div className="top-bar">
        <div className="page-info">
          <h1>Blog Posts</h1>
          <p>Browse the latest articles from our community</p>
        </div>
        <div className="top-bar-actions">
          {user ? (
            <Link to="/posts/new" className="btn btn-primary"><Plus size={15} /> New Post</Link>
          ) : (
            <Link to="/login" className="btn btn-outline">Login</Link>
          )}
        </div>
      </div>

      <div className="page-body">
        {loading ? (
          <div className="card"><div className="empty-state"><div className="loader" /></div></div>
        ) : posts.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <FileText size={36} />
              <div className="empty-title">No posts yet</div>
              <div className="empty-text">Be the first to share something!</div>
              {user && <Link to="/posts/new" className="btn btn-primary"><Plus size={15} /> Create Post</Link>}
            </div>
          </div>
        ) : (
          <div className="post-feed">
            {posts.map(post => (
              <div className="post-row" key={post.id}>
                <div className="post-avatar">{post.authorName?.[0]?.toUpperCase() ?? '?'}</div>
                <div className="post-info">
                  <Link to={`/posts/${post.id}`} className="post-title">{post.title}</Link>
                  <p className="post-excerpt">{post.content}</p>
                  <div className="post-meta-row">
                    <span><User size={13} /> {post.authorName ?? 'Unknown'}</span>
                    <span><Calendar size={13} /> {new Date(post.createdAt).toLocaleDateString()}</span>
                    {post.postType === 'VIDEO' && <span className="type-badge video"><Video size={12} /> Video</span>}
                    {post.postType === 'ARTICLE' && <span className="type-badge article"><FileText size={12} /> Article</span>}
                  </div>
                  {post.tags?.length > 0 && (
                    <div className="tag-row">
                      {post.tags.map(t => <span key={t.id} className="tag-chip">{t.name}</span>)}
                    </div>
                  )}
                </div>
                <div className="post-side">
                  <div className="action-links">
                    <Link to={`/posts/${post.id}`} title="View"><Eye size={15} /></Link>
                    {user?.id === post.authorId && (
                      <>
                        <Link to={`/posts/${post.id}/edit`} title="Edit"><Pencil size={15} /></Link>
                        <button className="act-danger" title="Delete" onClick={() => handleDelete(post.id)}>
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
