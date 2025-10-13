import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import api from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return (JSON.parse(localStorage.getItem('auth') || '{}') || {}).user || null
    } catch {
      return null
    }
  })
  const [accessToken, setAccessToken] = useState(() => {
    try {
      return (JSON.parse(localStorage.getItem('auth') || '{}') || {}).accessToken || null
    } catch {
      return null
    }
  })
  const [status, setStatus] = useState('ready')

  const initializing = useRef(true)

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const saved = localStorage.getItem('auth')
        let parsed = {}
        if (saved) {
          try {
            parsed = JSON.parse(saved) || {}
          } catch {
            parsed = {}
          }
        }
        if (!cancelled) {
          setUser(parsed.user || null)
          setAccessToken(parsed.accessToken || null)
          if (parsed.accessToken) {
            api.defaults.headers.common.Authorization = `Bearer ${parsed.accessToken}`
          } else {
            // Try silent refresh in background; don't block readiness
            api
              .post('/auth/refresh')
              .then((res) => {
                const { data, headers } = res
                const rt = headers && (headers['x-refresh-token'] || headers['X-Refresh-Token'])
                const next = { ...(parsed || {}), accessToken: data.accessToken }
                if (rt) next.refreshToken = rt
                localStorage.setItem('auth', JSON.stringify(next))
                setAccessToken(data.accessToken)
                api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`
              })
              .catch(() => {
                /* ignore */
              })
          }
          // Mark initialization complete now so routes can render
          setStatus('ready')
          initializing.current = false
        }
      } finally {
        // no-op; readiness is set immediately after initial state assignment
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    // Preserve existing refreshToken if present
    let existing = {}
    try {
      existing = JSON.parse(localStorage.getItem('auth') || '{}')
    } catch {}
    const payload = { ...(existing || {}), user, accessToken }
    localStorage.setItem('auth', JSON.stringify(payload))
    if (accessToken) {
      api.defaults.headers.common.Authorization = `Bearer ${accessToken}`
    } else {
      delete api.defaults.headers.common.Authorization
    }
  }, [user, accessToken])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { data, headers } = res
    const next = { user: data.user, accessToken: data.accessToken }
    const rt = headers && (headers['x-refresh-token'] || headers['X-Refresh-Token'])
    if (rt) next.refreshToken = rt
    localStorage.setItem('auth', JSON.stringify(next))
    api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`
    setUser(data.user)
    setAccessToken(data.accessToken)
    return data
  }, [])

  const register = useCallback(async (info) => {
    const { data } = await api.post('/auth/register', info)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {}
    setUser(null)
    setAccessToken(null)
    localStorage.removeItem('auth')
    delete api.defaults.headers.common.Authorization
  }, [])

  const value = useMemo(
    () => ({ user, accessToken, status, login, logout, register, setUser, setAccessToken }),
    [user, accessToken, status, login, logout, register]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
