import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL
if (!baseURL) {
  throw new Error(
    '[api] VITE_API_BASE_URL is not defined. Create .env or .env.local with VITE_API_BASE_URL=http://localhost:5000/api and restart dev server.'
  )
}

const api = axios.create({
  baseURL,
  withCredentials: true,
})

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

function getAuth() {
  try {
    return JSON.parse(localStorage.getItem('auth') || '{}')
  } catch {
    return {}
  }
}

function setAuth(next) {
  if (!next) {
    localStorage.removeItem('auth')
    return
  }
  localStorage.setItem('auth', JSON.stringify(next))
}

function persistFromHeaders(headers) {
  if (!headers) return
  try {
    const rt = headers['x-refresh-token'] || headers['X-Refresh-Token']
    if (rt) {
      const auth = getAuth()
      const updated = { ...auth, refreshToken: rt }
      setAuth(updated)
    }
  } catch {}
}

api.interceptors.request.use((config) => {
  const { accessToken } = getAuth()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  // Attach refresh token header if we have one (server also uses HttpOnly cookie)
  const { refreshToken } = getAuth()
  if (refreshToken) {
    config.headers['x-refresh-token'] = refreshToken
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    // Capture rotated refresh token if server sends it
    persistFromHeaders(response?.headers)
    return response
  },
  async (error) => {
    const originalRequest = error.config
    const path = (originalRequest?.url || '').toString()
    const isAuthEndpoint =
      path.startsWith('/auth/login') ||
      path.startsWith('/auth/register') ||
      path.startsWith('/auth/forgot-password') ||
      path.startsWith('/auth/reset-password')

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch(Promise.reject)
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await api.post('/auth/refresh')
        const { data, headers } = res
        const auth = getAuth()
        const newAuth = { ...auth, accessToken: data.accessToken }
        // Persist rotated refresh token from headers, if present
        const rt = headers && (headers['x-refresh-token'] || headers['X-Refresh-Token'])
        if (rt) newAuth.refreshToken = rt
        setAuth(newAuth)
        api.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`
        processQueue(null, data.accessToken)
        return api(originalRequest)
      } catch (err) {
        processQueue(err, null)
        // Do not force redirect or clear auth here; allow UI to handle gracefully
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api
