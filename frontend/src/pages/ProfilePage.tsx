import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import { ArrowLeft, Save, X, FileText, Video, Calendar, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../components/ui/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import type { Post, Profile, UserItem } from '../types'

export default function ProfilePage() {
  const { userId } = useParams()
  const { user } = useAuth()
  const isOwner = user?.id === Number(userId)

  const [profile, setProfile] = useState<Profile | null>(null)
  const [userInfo, setUserInfo] = useState<UserItem | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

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
        setPosts((postsRes.data as Post[]).filter(p => p.author?.id === Number(userId)))
      } catch {
        toast.error('Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [userId])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put(`/profiles/user/${userId}`, { bio, avatar })
      setProfile(res.data)
      setEditing(false)
      toast.success('Profile updated')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader title="Profile" actions={<Link to="/users" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> Back</Link>} />
      <div className="page-body"><div className="card"><LoadingSpinner /></div></div>
    </div>
  )

  const displayAvatar = avatar || profile?.avatar

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <PageHeader
        title={userInfo?.username ?? 'Profile'}
        description="Member profile"
        actions={<Link to="/users" className="btn btn-outline btn-sm"><ArrowLeft size={14} /> Members</Link>}
      />

      <div className="page-body">
        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 20 }}>

          <div className="card">
            <div className="card-body">
              <div className="profile-header" style={{ flexWrap: 'wrap', gap: 20 }}>
                <div className="profile-avatar">
                  {displayAvatar
                    ? <img src={displayAvatar} alt={userInfo?.username} />
                    : (userInfo?.username?.[0] ?? '?').toUpperCase()
                  }
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-dark)', marginBottom: 4 }}>
                    {userInfo?.username}
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                    <Mail size={13} /> {userInfo?.email}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={12} />
                    Joined {userInfo?.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '—'}
                  </p>

                  {!editing && profile?.bio && (
                    <p style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-light)', fontSize: 14, color: 'var(--text-body)', lineHeight: 1.6 }}>
                      {profile.bio}
                    </p>
                  )}

                  {!editing && isOwner && (
                    <button className="btn btn-outline btn-sm" style={{ marginTop: 14 }} onClick={() => setEditing(true)}>
                      Edit Profile
                    </button>
                  )}

                  {editing && (
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-light)' }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="bio">Bio</label>
                        <textarea
                          id="bio"
                          className="form-input"
                          rows={3}
                          value={bio}
                          onChange={e => setBio(e.target.value)}
                          placeholder="Tell us about yourself…"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="avatar">Avatar URL</label>
                        <input
                          id="avatar"
                          type="url"
                          className="form-input"
                          value={avatar}
                          onChange={e => setAvatar(e.target.value)}
                          placeholder="https://…"
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                          <Save size={14} /> {saving ? 'Saving…' : 'Save'}
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>
                          <X size={14} /> Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-header-title">
                <FileText size={15} />
                Posts
                <span className="count-pill">{posts.length}</span>
              </span>
            </div>

            {posts.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 20px' }}>
                <p style={{ color: 'var(--text-light)', fontSize: 13 }}>No posts yet.</p>
              </div>
            ) : (
              <div style={{ padding: '0 0 4px' }}>
                {posts.map((p, i) => (
                  <Link
                    key={p.id}
                    to={`/posts/${p.id}`}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 20px', textDecoration: 'none',
                      borderBottom: i < posts.length - 1 ? '1px solid var(--border-light)' : 'none',
                      transition: 'background var(--transition)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div>
                      <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-dark)', marginBottom: 2 }}>{p.title}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-light)' }}>
                        {new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    {p.postType === 'VIDEO' && (
                      <span className="badge badge-video"><Video size={10} />Video</span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
