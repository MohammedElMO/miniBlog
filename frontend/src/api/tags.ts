import api from '../api'
import type { Tag } from '../types'

export const fetchTags = async (): Promise<Tag[]> => {
  const res = await api.get('/tags')
  return res.data
}

export const createTag = async (name: string): Promise<Tag> => {
  const res = await api.post('/tags', { name })
  return res.data
}

export const renameTag = async (id: number, name: string): Promise<Tag> => {
  const res = await api.put(`/tags/${id}`, { name })
  return res.data
}

export const deleteTag = async (id: number): Promise<void> => {
  await api.delete(`/tags/${id}`)
}

export const setTagsOnPost = async (postId: number, tagIds: number[]): Promise<void> => {
  await api.put(`/tags/posts/${postId}/tags`, { tagIds })
}
