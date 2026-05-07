import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FileText, Users, PlusCircle, LogOut, LogIn, PenLine, Tag, Menu, Settings } from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  const handleLogout = async () => {
    await logout()
    close()
    navigate('/login')
  }

  const nav = (
    <nav className="sidebar-nav">
      <p className="sidebar-section-label">Navigation</p>

      <NavLink to="/posts" onClick={close}>
        <FileText size={18} /><span>Blog Posts</span>
      </NavLink>

      <NavLink to="/users" onClick={close}>
        <Users size={18} /><span>Members</span>
      </NavLink>

      {user && (
        <NavLink to="/tags" onClick={close}>
          <Tag size={18} /><span>Tags</span>
        </NavLink>
      )}

      {user && (
        <>
          <p className="sidebar-section-label">Create</p>
          <NavLink to="/posts/new" onClick={close}>
            <PlusCircle size={18} /><span>New Post</span>
          </NavLink>
        </>
      )}

      <p className="sidebar-section-label">Account</p>

      {user ? (
        <button className="nav-btn" onClick={handleLogout}>
          <LogOut size={18} /><span>Logout</span>
        </button>
      ) : (
        <NavLink to="/login" onClick={close}>
          <LogIn size={18} /><span>Login</span>
        </NavLink>
      )}
    </nav>
  )

  return (
    <div className="app-shell">
      <div className={`mobile-overlay${open ? ' show' : ''}`} onClick={close} />

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none' }} onClick={close}>
          <div className="logo-icon"><PenLine size={16} /></div>
          <span className="logo-name">MiniBlog</span>
        </Link>

        {nav}

        {user && (
          <div className="sidebar-footer">
            <NavLink to={`/profile/${user.id}`} className="sidebar-user" onClick={close}>
              <div className="user-avatar">{user.username[0].toUpperCase()}</div>
              <div className="user-info">
                <span className="user-name">{user.username}</span>
                <span className="user-handle">View profile</span>
              </div>
              <Settings size={14} className="settings-icon" />
            </NavLink>
          </div>
        )}
      </aside>

      <div className="mobile-topbar">
        <button className="hamburger" onClick={() => setOpen(o => !o)} aria-label="Menu">
          <Menu size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, borderRadius: 6, background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PenLine size={13} color="#fff" />
          </div>
          <span className="logo-name">MiniBlog</span>
        </div>
        <div style={{ width: 32 }} />
      </div>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
