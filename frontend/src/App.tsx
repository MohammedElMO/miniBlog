import { Routes, Route } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import PostFeed from './pages/PostFeed'
import PostDetail from './pages/PostDetail'
import PostForm from './pages/PostForm'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import UserList from './pages/UserList'
import ProfilePage from './pages/ProfilePage'
import TagsPage from './pages/TagsPage'

export default function App() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
        <div className="loader" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route path="/posts" element={<PostFeed />} />
        <Route path="/posts/new" element={<PostForm />} />
        <Route path="/posts/:id" element={<PostDetail />} />
        <Route path="/posts/:id/edit" element={<PostForm />} />
        <Route path="/users" element={<UserList />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/tags" element={<TagsPage />} />
      </Route>
    </Routes>
  )
}
