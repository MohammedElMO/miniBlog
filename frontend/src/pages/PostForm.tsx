import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { ArrowLeft, FileText, Video, Hash } from 'lucide-react'
import toast from 'react-hot-toast'
import TagSelector from '../components/tags/TagSelector'
import type { Tag } from '../types'
import PageHeader from '../components/ui/PageHeader'

export default function PostForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [postType, setPostType] = useState<'ARTICLE' | 'VIDEO'>('ARTICLE')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState<Tag[]>([])
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (isEdit) {
      api.get(`/posts/${id}`).then(r => {
        if (r.data.author?.id !== user.id) {
          toast.error('You can only edit your own posts')
          navigate(`/posts/${id}`)
          return
        }
        setTitle(r.data.title)
        setContent(r.data.content || '')
        setPostType(r.data.postType || 'ARTICLE')
        setUrl(r.data.url || '')
        setTags(r.data.tags || [])
      }).catch(() => navigate('/posts'))
    }
  }, [id, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const body: Record<string, unknown> = { title, content, postType, tagIds: tags.map(t => t.id) }
      if (postType === 'VIDEO') body.url = url

      if (isEdit) {
        await api.put(`/posts/${id}`, body)
        toast.success('Post updated')
        navigate(`/posts/${id}`)
      } else {
        const res = await api.post('/posts', body)
        toast.success('Post published!')
        navigate(`/posts/${res.data.id}`)
      }
    } catch {
      toast.error('Failed to save post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader
        title={isEdit ? 'Edit Post' : 'New Post'}
        description={isEdit ? 'Update your post' : 'Share something with the community'}
        actions={
          <Link to="/posts" className="btn btn-outline btn-sm">
            <ArrowLeft size={14} /> Cancel
          </Link>
        }
      />

      <div className="page-body">
        <div style={{ maxWidth: 720 }}>
          <div className="card">
            <div className="card-body">
              {!isEdit && (
                <div className="type-tabs" style={{ marginBottom: 24 }}>
                  <button
                    type="button"
                    className={`type-tab${postType === 'ARTICLE' ? ' active' : ''}`}
                    onClick={() => setPostType('ARTICLE')}
                  >
                    <FileText size={15} /> Article
                  </button>
                  <button
                    type="button"
                    className={`type-tab${postType === 'VIDEO' ? ' active' : ''}`}
                    onClick={() => setPostType('VIDEO')}
                  >
                    <Video size={15} /> Video
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="title">Title</label>
                  <input
                    id="title"
                    className="form-input"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Enter a title…"
                    required
                    autoFocus
                  />
                </div>

                {postType === 'VIDEO' && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="url">Video URL</label>
                    <input
                      id="url"
                      type="url"
                      className="form-input"
                      value={url}
                      onChange={e => setUrl(e.target.value)}
                      placeholder="https://www.youtube.com/embed/…"
                      required
                    />
                    <p className="form-hint">Paste an embed URL (YouTube, Vimeo, etc.)</p>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="content">
                    {postType === 'VIDEO' ? 'Description' : 'Content'}
                  </label>
                  <textarea
                    id="content"
                    className="form-input"
                    rows={postType === 'VIDEO' ? 6 : 14}
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder={postType === 'VIDEO' ? 'Describe the video…' : 'Write your post…'}
                    required
                    style={{ minHeight: postType === 'VIDEO' ? 120 : 280 }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Hash size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                    Tags
                  </label>
                  <TagSelector value={tags} onChange={setTags} />
                </div>

                <div style={{ paddingTop: 16, borderTop: '1px solid var(--border-light)', display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving…' : isEdit ? 'Update Post' : 'Publish Post'}
                  </button>
                  <Link to="/posts" className="btn btn-outline">Cancel</Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
