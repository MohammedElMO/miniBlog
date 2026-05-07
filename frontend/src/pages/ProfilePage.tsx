import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { ArrowLeft, Save, FileText, Video } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { userId } = useParams()
  const { user } = useAuth()
  const isOwner = user?.id === Number(userId)
  const [profile, setProfile] = useState<any>(null)
  const [userInfo, setUserInfo] = useState<any>(null)
  const [posts, setPosts] = useState<any[]>([])
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [uRes, pRes, postsRes] = await Promise.all([
          api.get(`/users/${userId}`),
          api.get(`/profiles/user/${userId}`).catch(() => ({ data: null })),
          api.get('/posts'),
        ])
        setUserInfo(uRes.data)
        setProfile(pRes.data)
        setBio(pRes.data?.bio || '')
        setAvatar(pRes.data?.avatar || '')
        setPosts(postsRes.data.filter((p: any) => p.authorId === Number(userId)))
      } catch {
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userId])

  const handleSave = async () => {
    try {
      const res = await api.put(`/profiles/user/${userId}`, { bio, avatar })
      setProfile(res.data)
      setEditing(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update profile')
    }
  }

  if (loading) return <div className="page-body"><div className="card"><div className="empty-state"><div className="loader" /></div></div></div>

  return (
    <>
      <div className="top-bar">
        <div className="page-info">
          <h1>Profile</h1>
          <p>{userInfo?.username}'s profile</p>
        </div>
        <div className="top-bar-actions">
          <Link to="/users" className="btn btn-outline"><ArrowLeft size={15} /> Back</Link>
        </div>
      </div>

      <div className="page-body">
        <div style={{ display: 'grid', gap: 20, maxWidth: 800 }}>
          <div className="card">
            <div className="card-body" style={{ padding: '28px 24px' }}>
              <div className="profile-header">
                <div className="profile-avatar-large">
                  {avatar ? <img src={avatar} alt={userInfo?.username} /> : userInfo?.username?.[0]?.toUpperCase()}
                </div>
                <div className="profile-info">
                  <h2>{userInfo?.username}</h2>
                  <p className="profile-email">{userInfo?.email}</p>
                  <p className="profile-date">Member since {userInfo?.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}</p>
                </div>
              </div>

              {editing ? (
                <div style={{ marginTop: 20 }}>
                  <div className="form-group">
                    <label>Bio</label>
                    <textarea rows={3} value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell us about yourself..." />
                  </div>
                  <div className="form-group">
                    <label>Avatar URL</label>
                    <input type="url" value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="https://..." />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={14} /> Save</button>
                    <button className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  {profile?.bio && <p className="profile-bio">{profile.bio}</p>}
                  {isOwner && (
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={() => setEditing(true)}>
                      Edit Profile
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3><FileText size={16} /> Posts ({posts.length})</h3>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {posts.length > 0 ? (
                <div className="post-feed" style={{ border: 'none', borderRadius: 0 }}>
                  {posts.map(p => (
                    <div className="post-row" key={p.id}>
                      <div className="post-info" style={{ paddingLeft: 0 }}>
                        <Link to={`/posts/${p.id}`} className="post-title">{p.title}</Link>
                        <div className="post-meta-row">
                          <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                          {p.postType === 'VIDEO' && <span className="type-badge video"><Video size={12} /> Video</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state" style={{ padding: 32 }}>
                  <div className="empty-text">No posts yet</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
