import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthProvider.jsx'
import { register as registerApi } from '../../services/auth.js'
import './Register.css'

export default function Register() {
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState(location.state?.email || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [dob, setDob] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [mobile, setMobile] = useState('')
  const [profilePhoto, setProfilePhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match')
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Please enter a valid email')
      }
      if (mobile && !/^[0-9+()\-\s]{7,20}$/.test(mobile)) {
        throw new Error('Please enter a valid mobile number')
      }
      // Basic password strength check
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(password)) {
        throw new Error('Password must include upper, lower, number, and special char, min 8.')
      }

      const form = new FormData()
      const username = `${firstName || ''} ${lastName || ''}`.trim() || email.split('@')[0]
      form.append('username', username)
      form.append('email', email)
      form.append('password', password)
      if (firstName) form.append('firstName', firstName)
      if (lastName) form.append('lastName', lastName)
      if (dob) form.append('dob', dob)
      if (age) form.append('age', age)
      if (gender) form.append('gender', gender)
      if (mobile) form.append('mobile', mobile)
      if (profilePhoto) form.append('profilePhoto', profilePhoto)

      await registerApi(form)
      // Auto-login after register
      await login(email, password)
      navigate('/')
    } catch (err) {
      const data = err.response?.data || {}
      setError(data.msg || data.error || err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-form" onSubmit={onSubmit}>
        <h1 className="title">Register</h1>
        {error && <div className="form-error">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label>First Name</label>
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          </div>
          <div>
            <label>Last Name</label>
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
          </div>
        </div>

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label>Password</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                style={{ flex: 1 }}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="btn-ghost"
                aria-label="Toggle password visibility"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              Password must be 8+ chars and include upper, lower, number, and special character.
            </div>
          </div>
          <div>
            <label>Confirm Password</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                style={{ flex: 1 }}
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="btn-ghost"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label>Date of Birth</label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <div>
            <label>Age</label>
            <select value={age} onChange={(e) => setAge(e.target.value)}>
              <option value="">Select age</option>
              {Array.from({ length: 100 - 13 + 1 }, (_, i) => 13 + i).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label>Gender</label>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="gender"
              value="male"
              checked={gender === 'male'}
              onChange={(e) => setGender(e.target.value)}
            />{' '}
            Male
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="gender"
              value="female"
              checked={gender === 'female'}
              onChange={(e) => setGender(e.target.value)}
            />{' '}
            Female
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="gender"
              value="other"
              checked={gender === 'other'}
              onChange={(e) => setGender(e.target.value)}
            />{' '}
            Other
          </label>
        </div>

        <label>Mobile Number</label>
        <input
          type="tel"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          placeholder="e.g. +1 555 123 4567"
        />

        <label>Profile Photo</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0]
            setProfilePhoto(file || null)
            if (file) {
              const url = URL.createObjectURL(file)
              setPhotoPreview(url)
            } else {
              setPhotoPreview('')
            }
          }}
        />
        {photoPreview && (
          <img
            src={photoPreview}
            alt="preview"
            style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8 }}
          />
        )}

        <button className="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create account'}
        </button>
        <div className="links">
          <Link to="/login">Have an account? Login</Link>
        </div>
      </form>
    </div>
  )
}
