import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import BlogForm from '../../components/BlogForm/BlogForm.jsx'
import { getBlog, updateBlog } from '../../services/blogs.js'
import './EditBlog.css'

export default function EditBlog() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [initial, setInitial] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    getBlog(id)
      .then((b) => {
        if (!ignore) setInitial(b)
      })
      .catch((e) => setError(e.response?.data?.message || e.message))
      .finally(() => setLoading(false))
    return () => {
      ignore = true
    }
  }, [id])

  const onSubmit = async (payload) => {
    setBusy(true)
    setError('')
    try {
      const b = await updateBlog(id, payload)
      navigate(`/blogs/${b._id}`)
    } catch (e) {
      setError(e.response?.data?.message || e.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="wrap">Loading...</div>
  if (!initial) return <div className="wrap text-rose-600">{error || 'Not found'}</div>

  return (
    <div className="wrap">
      <BlogForm
        initial={initial}
        onSubmit={onSubmit}
        submitLabel="Update"
        busy={busy}
        error={error}
      />
    </div>
  )
}
