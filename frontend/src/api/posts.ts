import api from '../api'
import type { Post } from '../types'

export const fetchPosts = async (): Promise<Post[]> => {
  const res = await api.get('/posts')
  return res.data
}

export const fetchPost = async (id: number): Promise<Post> => {
  const res = await api.get(`/posts/${id}`)
  return res.data
}

export const createPost = async (body: Record<string, unknown>): Promise<Post> => {
  const res = await api.post('/posts', body)
  return res.data
}

export const updatePost = async (id: number, body: Record<string, unknown>): Promise<Post> => {
  const res = await api.put(`/posts/${id}`, body)
  return res.data
}

export const deletePost = async (id: number): Promise<void> => {
  await api.delete(`/posts/${id}`)
}
