import {useEffect, useState} from 'react'
import {useParams, useNavigate, Link} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import api from '../api'
import {ArrowLeft, LucideHash} from 'lucide-react'
import toast from 'react-hot-toast'
import ComboBoxListTag from "../components/ComboBox.tsx";
import type {Tag} from "../hooks";

export default function PostForm() {
    const {id} = useParams()
    const {user} = useAuth()
    const navigate = useNavigate()
    const isEdit = Boolean(id)

    const [postType, setPostType] = useState<'ARTICLE' | 'VIDEO'>('ARTICLE')
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [_, setTags] = useState([] as Tag[])
    const [url, setUrl] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return
        }
        if (isEdit) {
            api.get(`/posts/${id}`).then(r => {
                if (r.data.authorId !== user.id) {
                    toast.error('You can only edit your own posts')
                    navigate(`/posts/${id}`)
                    return
                }
                setTitle(r.data.title)
                setContent(r.data.content || '')
                setPostType(r.data.postType || 'ARTICLE')
                setUrl(r.data.url || '')
            }).catch(() => navigate('/posts'))
        }
    }, [id])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const body: any = {title, content, postType}
            if (postType === 'VIDEO') body.url = url
            if (!isEdit) body.author = {id: user!.id}

            if (isEdit) {
                await api.put(`/posts/${id}`, body)
                toast.success('Post updated')
                navigate(`/posts/${id}`)
            } else {
                const res = await api.post('/posts', body)
                toast.success('Post published')
                navigate(`/posts/${res.data.id}`)
            }
        } catch {
            toast.error('Failed to save post')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="top-bar">
                <div className="page-info">
                    <h1>{isEdit ? 'Edit Post' : 'Create New Post'}</h1>
                    <p>{isEdit ? 'Make changes to your post' : 'Share something with the community'}</p>
                </div>
                <div className="top-bar-actions">
                    <Link to="/posts" className="btn btn-outline"><ArrowLeft size={15}/> Back</Link>
                </div>
            </div>

            <div className="page-body">
                <div className="card" style={{maxWidth: 760}}>
                    <div className="card-body" style={{padding: '28px 24px'}}>
                        {!isEdit && (
                            <div className="type-switcher">
                                <button
                                    className={`type-tab ${postType === 'ARTICLE' ? 'active' : ''}`}
                                    onClick={() => setPostType('ARTICLE')}
                                    type="button"
                                >Article
                                </button>
                                <button
                                    className={`type-tab ${postType === 'VIDEO' ? 'active' : ''}`}
                                    onClick={() => setPostType('VIDEO')}
                                    type="button"
                                >Video Post
                                </button>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="title">Title</label>
                                <input id="title" type="text" value={title} onChange={e => setTitle(e.target.value)}
                                       required placeholder="Enter a title"/>
                            </div>

                            {postType === 'VIDEO' && (
                                <div className="form-group">
                                    <label htmlFor="url">Video URL</label>
                                    <input id="url" type="url" value={url} onChange={e => setUrl(e.target.value)}
                                           required placeholder="https://youtube.com/embed/..."/>
                                    <div className="form-hint">Paste an embed URL from YouTube, Vimeo, etc.</div>
                                </div>
                            )}

                            <div className="form-group">
                                <label htmlFor="content">{postType === 'VIDEO' ? 'Description' : 'Content'}</label>
                                <textarea
                                    id="content" rows={postType === 'VIDEO' ? 6 : 14} value={content}
                                    onChange={e => setContent(e.target.value)} required
                                    placeholder="Write here..."
                                />
                            </div>

                            <div style={{display: 'flex', gap: 8, marginTop: 6}}>
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Saving...' : isEdit ? 'Update Post' : 'Publish Post'}
                                </button>
                                <Link to="/posts" className="btn btn-outline">Cancel</Link>
                            </div>

                            <div className="form-group">
                                <label htmlFor="hashtags"
                                       className="flex  flex-col justify-center "><LucideHash/><span>tags</span></label>
                                <ComboBoxListTag onSelect={(tag) => setTags((tags) => [...tags, tag])}/>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    )
}
