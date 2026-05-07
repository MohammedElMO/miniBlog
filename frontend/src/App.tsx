import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import PostFeed from './pages/PostFeed'
import PostDetail from './pages/PostDetail'
import PostForm from './pages/PostForm'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import UserList from './pages/UserList'
import ProfilePage from './pages/ProfilePage'

export default function App() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8f9fb' }}>
        <div className="loader" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/posts" replace />} />
        <Route path="/posts" element={<PostFeed />} />
        <Route path="/posts/:id" element={<PostDetail />} />
        <Route path="/posts/new" element={<PostForm />} />
        <Route path="/posts/:id/edit" element={<PostForm />} />
        <Route path="/users" element={<UserList />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
      </Route>
    </Routes>
  )
}
