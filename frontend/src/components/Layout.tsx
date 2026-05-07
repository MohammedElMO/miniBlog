import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FileText, Users, PlusCircle, LogOut, LogIn, PenLine, Search, Settings
} from 'lucide-react'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-dot"><PenLine size={14} /></div>
          <h2>Mini<span>Blog</span></h2>
        </div>

        <div className="sidebar-search">
          <Search size={14} />
          <input type="text" placeholder="Search..." />
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Main Menu</div>
          <NavLink to="/posts" className={({ isActive }) => isActive ? 'active' : ''}>
            <FileText size={16} /><span>Blog Posts</span>
          </NavLink>
          <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
            <Users size={16} /><span>Users</span>
          </NavLink>

          <div className="nav-label">Account</div>
          {user ? (
            <>
              <NavLink to="/posts/new">
                <PlusCircle size={16} /><span>New Post</span>
              </NavLink>
              <button className="nav-btn" onClick={handleLogout}>
                <LogOut size={16} /><span>Logout</span>
              </button>
            </>
          ) : (
            <NavLink to="/login">
              <LogIn size={16} /><span>Login</span>
            </NavLink>
          )}
        </nav>

        {user && (
          <div className="sidebar-footer">
            <NavLink to={`/profile/${user.id}`} className="sidebar-user">
              <div className="user-avatar">{user.username[0].toUpperCase()}</div>
              <div className="user-details">
                <span className="user-name">{user.username}</span>
                <span className="user-role">Author</span>
              </div>
              <Settings size={14} className="user-settings" />
            </NavLink>
          </div>
        )}
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
