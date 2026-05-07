export interface Tag {
  id: number
  name: string
}

export interface Author {
  id: number
  username: string
  email?: string
}

export interface Post {
  id: number
  title: string
  content: string
  createdAt: string
  author: Author
  postType: 'ARTICLE' | 'VIDEO'
  tags: Tag[]
  url?: string
}

export interface UserItem {
  id: number
  username: string
  email: string
  createdAt: string
}

export interface Comment {
  id: number
  content: string
  createdAt: string
  postId?: number
  authorId?: number
  authorName?: string
}

export interface Profile {
  id: number
  bio: string
  avatar: string
  userId: number
}
