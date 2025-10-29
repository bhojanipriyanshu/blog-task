import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../services/api.js'
import { likeBlog } from '../../services/blogs.js'
import { isAuthenticated, getCurrentUser } from '../../services/auth.js'
import TagBadge from '../../components/TagBadge/TagBadge'
import './Home.css'

export default function Home() {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('global')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    const qtab = searchParams.get('tab') === 'mine' ? 'mine' : 'global'
    if (qtab !== tab) {
      setTab(qtab)
      setPage(1)
    }
  }, [searchParams])

  useEffect(() => {
    let ignore = false
    setLoading(true)
    const endpoint = tab === 'mine' ? '/blogs/mine' : '/blogs'
    api
      .get(endpoint, { params: { page, limit: 10 } })
      .then(({ data }) => {
        if (ignore) return
        const user = getCurrentUser()
        const uid = user?.id || user?._id || null
        const items = (data.items || []).map((b) => {
          const likesCount = b.likesCount ?? (Array.isArray(b.likes) ? b.likes.length : 0)
          let isLiked = false
          if (uid && Array.isArray(b.likes)) {
            isLiked = b.likes.some((l) => (l?._id || l)?.toString?.() === uid)
          }
          return { ...b, likesCount, isLiked }
        })
        setItems(items)
        setTotalPages(data.totalPages || 1)
      })
      .catch((e) => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false))
    return () => {
      ignore = true
    }
  }, [page, tab])

  return (
    <div className="home">
      <h1 className="title">Latest Blogs</h1>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <button
          className={tab === 'global' ? 'btn active' : 'btn'}
          onClick={() => {
            setSearchParams({})
            setPage(1)
          }}
        >
          Global
        </button>
        {isAuthenticated() && (
          <button
            className={tab === 'mine' ? 'btn active' : 'btn'}
            onClick={() => {
              setSearchParams({ tab: 'mine' })
              setPage(1)
            }}
          >
            My Blogs
          </button>
        )}
      </div>
      {loading && <div className="muted">Loading...</div>}
      {error && <div className="error">{error}</div>}
      {!loading && items.length === 0 && <div className="muted">No blogs yet.</div>}
      <div className="feed">
        {items.map((b) => {
          const firstImage = (Array.isArray(b.imageUrls) && b.imageUrls[0]) || b.imageUrl || null
          const commentsCount = Array.isArray(b.comments) ? b.comments.length : b.commentsCount || 0
          const excerpt = getExcerpt(b.content)
          const user = getCurrentUser()
          const uid = user?._id || user?.id
          const isOwnerOrAdmin =
            !!user && (user.role === 'admin' || uid === (b.author?._id || b.author?.id))
          return (
            <Link to={`/blogs/${b._id}`} key={b._id} className="post">
              <div
                className="post-header"
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                {b.author?.profilePhoto ? (
                  <img
                    src={b.author.profilePhoto}
                    alt="avatar"
                    style={{ width: 28, height: 28, borderRadius: '9999px', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '9999px',
                      background: '#e5e7eb',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span style={{ fontSize: 12, color: '#6b7280' }}>
                      {(b.author?.username || 'U').slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="post-author">
                  {`${(b.author?.firstName || '').trim()} ${(b.author?.lastName || '').trim()}`.trim() ||
                    b.author?.username ||
                    'Unknown'}
                </div>
              </div>
              <div className="post-title">{b.title}</div>
              {firstImage && (
                <img className="post-image" src={firstImage} alt="cover" loading="lazy" />
              )}
              <div className="post-excerpt">{excerpt}</div>
              {b.tags && b.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {b.tags.slice(0, 5).map((tag) => (
                    <TagBadge key={tag} tag={tag} clickable={false} />
                  ))}
                  {b.tags.length > 5 && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      +{b.tags.length - 5} more
                    </span>
                  )}
                </div>
              )}
              <div className="post-footer">
                <div className="counts">
                  <span className="count">{commentsCount} comments</span>
                  <span className="dot">•</span>
                  <span className="count">{b.likesCount} likes</span>
                </div>
                <div className="post-actions">
                  <button
                    className={`action-btn like-btn ${b.isLiked ? 'liked' : ''}`}
                    onClick={async (e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      if (!isAuthenticated()) {
                        window.location.href = '/login'
                        return
                      }
                      try {
                        const data = await likeBlog(b._id)
                        setItems((arr) =>
                          arr.map((it) =>
                            it._id === b._id
                              ? { ...it, likesCount: data.likesCount, isLiked: data.isLiked }
                              : it
                          )
                        )
                      } catch (_) {}
                    }}
                    aria-label="Like blog"
                    title="Like"
                  >
                    {b.isLiked ? '♥' : '♡'} {b.likesCount}
                  </button>
                  {isOwnerOrAdmin && (
                    <Link
                      to={`/edit/${b._id}`}
                      className="action-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                      }}
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <span>
          {page} / {totalPages}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}

function getExcerpt(html = '', max = 200) {
  const text = (html || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return text
  return text.slice(0, max).trim() + '…'
}
