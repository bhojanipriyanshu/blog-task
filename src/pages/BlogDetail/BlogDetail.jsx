import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'
import { getBlog, likeBlog, deleteBlog, addComment, deleteComment } from '../../services/blogs.js'
import './BlogDetail.css'

export default function BlogDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [comment, setComment] = useState('')
  const isOwnerOrAdmin = useMemo(() => {
    if (!user || !blog) return false
    return user.role === 'admin' || user._id === blog.author?._id
  }, [user, blog])

  const fetchBlog = () => {
    setLoading(true)
    getBlog(id)
      .then(setBlog)
      .catch((e) => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false))
  }

  const sanitizedContent = useMemo(() => {
    const html = blog?.content || ''
    // Remove <script> and <style> blocks and dangerous attributes
    const stripped = (html || '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/ on[a-z]+\s*=\s*"[^"]*"/gi, '')
      .replace(/ on[a-z]+\s*=\s*'[^']*'/gi, '')
      .replace(/ on[a-z]+\s*=\s*[^\s>]+/gi, '')
    return stripped
  }, [blog?.content])

  useEffect(() => {
    fetchBlog()
  }, [id])

  const onLike = async () => {
    try {
      const data = await likeBlog(id)
      setBlog((b) => ({ ...b, likesCount: data.likesCount }))
    } catch (e) {
      /* ignore */
    }
  }

  const onDelete = async () => {
    if (!confirm('Delete this blog?')) return
    try {
      await deleteBlog(id)
      navigate('/')
    } catch (e) {
      alert(e.response?.data?.message || e.message)
    }
  }

  const onAddComment = async (e) => {
    e.preventDefault()
    const text = (comment || '').trim()
    if (!text) return
    try {
      const c = await addComment(id, { text })
      setBlog((b) => ({ ...b, comments: [c, ...(b.comments || [])] }))
      setComment('')
    } catch (e) {
      alert(e.response?.data?.message || e.message)
    }
  }

  const onDeleteComment = async (cid) => {
    try {
      await deleteComment(id, cid)
      setBlog((b) => ({ ...b, comments: (b.comments || []).filter((x) => x._id !== cid) }))
    } catch (e) {
      alert(e.response?.data?.message || e.message)
    }
  }

  if (loading) return <div className="container">Loading...</div>
  if (error) return <div className="container text-rose-600">{error}</div>
  if (!blog) return null

  return (
    <div className="blog-detail container">
      <h1 className="title">{blog.title}</h1>
      <div className="meta">By {blog.author?.username || 'Unknown'}</div>
      {Array.isArray(blog.imageUrls) && blog.imageUrls.length > 0 ? (
        <div className="images">
          {blog.imageUrls.map((url, idx) => (
            <img key={idx} className="post-img" src={url} alt={`image-${idx + 1}`} loading="lazy" />
          ))}
        </div>
      ) : blog.imageUrl ? (
        <div className="images">
          <img className="post-img" src={blog.imageUrl} alt="cover" loading="lazy" />
        </div>
      ) : null}

      <div className="content" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
      <div className="actions">
        <button className="action-btn" onClick={onLike}>
          ❤ {blog.likesCount || 0}
        </button>
        {isOwnerOrAdmin && (
          <>
            <Link className="action-btn primary" to={`/edit/${blog._id}`}>
              Edit
            </Link>
            <button className="action-btn danger" onClick={onDelete}>
              Delete
            </button>
          </>
        )}
      </div>

      <section className="comments">
        <h2 className="subtitle">Comments</h2>
        {user ? (
          <form className="comment-form" onSubmit={onAddComment}>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment..."
            />
            <button className="action-btn primary">Post</button>
          </form>
        ) : (
          <div className="muted">Login to comment.</div>
        )}
        <ul className="comment-list">
          {(blog.comments || []).map((c) => (
            <li className="comment-item" key={c._id}>
              <div className="c-meta">
                <strong>{c.author?.username || 'User'}</strong>
              </div>
              <div className="c-text">{c.text}</div>
              {(() => {
                const uid = user?._id || user?.id
                const cid = c.author?._id || c.author?.id
                return uid && cid && uid === cid
              })() && (
                <button className="action-btn sm" onClick={() => onDeleteComment(c._id)}>
                  Delete
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
