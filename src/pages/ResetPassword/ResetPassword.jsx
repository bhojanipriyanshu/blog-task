import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import './ResetPassword.css'

export default function ResetPassword() {
  const [search] = useSearchParams()
  const navigate = useNavigate()
  const token = search.get('token')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!token) {
      setError('Invalid token')
      return
    }
    setLoading(true)
    setError('')
    setMessage('')
    try {
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(password)) {
        throw new Error('Password must include upper, lower, number, and special char, min 8.')
      }
      const { data } = await api.post('/auth/reset-password', { token, password })
      setMessage(data.message || 'Password has been reset.')
      setTimeout(() => navigate('/login'), 1500)
    } catch (e) {
      setError(e.response?.data?.message || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-form" onSubmit={onSubmit}>
        <h1 className="title">Reset Password</h1>
        {message && <div className="form-success">{message}</div>}
        {error && <div className="form-error">{error}</div>}
        <label>New Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="submit" disabled={loading}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  )
}
