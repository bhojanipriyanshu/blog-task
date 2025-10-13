import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BlogForm from '../../components/BlogForm/BlogForm.jsx'
import { createBlog } from '../../services/blogs.js'
import './CreateBlog.css'

export default function CreateBlog() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (payload) => {
    setBusy(true)
    setError('')
    try {
      const blog = await createBlog(payload)
      navigate(`/blogs/${blog._id}`)
    } catch (e) {
      setError(e.response?.data?.error || e.response?.data?.message || e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="wrap">
      <BlogForm onSubmit={onSubmit} submitLabel="Create" busy={busy} error={error} />
    </div>
  )
}
