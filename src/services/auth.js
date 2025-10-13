import api from './api'

const AUTH_KEY = 'auth'

export function readAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || '{}')
  } catch {
    return {}
  }
}
export function writeAuth(payload) {
  if (!payload) return localStorage.removeItem(AUTH_KEY)
  localStorage.setItem(AUTH_KEY, JSON.stringify(payload))
}
export function clearAuth() {
  localStorage.removeItem(AUTH_KEY)
}

export function getAccessToken() {
  return readAuth().accessToken || null
}

export function getCurrentUser() {
  return readAuth().user || null
}

export function isAuthenticated() {
  return !!getAccessToken()
}

export function requireAuth() {
  if (!isAuthenticated()) {
    const err = new Error('Unauthorized')
    err.code = 'UNAUTHORIZED'
    throw err
  }
}

export async function login(email, password) {
  const res = await api.post('/auth/login', { email, password })
  const { data, headers } = res
  const next = { user: data.user, accessToken: data.accessToken }
  const rt = headers && (headers['x-refresh-token'] || headers['X-Refresh-Token'])
  if (rt) next.refreshToken = rt
  writeAuth(next)
  return data
}

export async function register(payload) {
  let body = payload
  if (!(payload instanceof FormData)) {
    const fd = new FormData()
    Object.entries(payload || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, v)
    })
    body = fd
  }
  const { data } = await api.post('/auth/register', body)
  return data
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } catch {}
  clearAuth()
}

export async function refresh() {
  const res = await api.post('/auth/refresh')
  const { data, headers } = res
  const auth = readAuth()
  const updated = { ...auth, accessToken: data.accessToken }
  const rt = headers && (headers['x-refresh-token'] || headers['X-Refresh-Token'])
  if (rt) updated.refreshToken = rt
  writeAuth(updated)
  return data
}

export async function forgotPassword(email) {
  const { data } = await api.post('/auth/forgot-password', { email })
  return data
}

export async function resetPassword({ token, password }) {
  const { data } = await api.post('/auth/reset-password', { token, password })
  return data
}

export function hasRole(role) {
  const user = getCurrentUser()
  return !!user && user.role === role
}

export function requireRole(role) {
  const user = getCurrentUser()
  if (!user || user.role !== role) {
    const err = new Error('Forbidden')
    err.code = 'FORBIDDEN'
    throw err
  }
}

export function ensureAuthorized(roles = []) {
  const user = getCurrentUser()
  if (!user) {
    const err = new Error('Unauthorized')
    err.code = 'UNAUTHORIZED'
    throw err
  }
  if (roles.length && !roles.includes(user.role)) {
    const err = new Error('Forbidden')
    err.code = 'FORBIDDEN'
    throw err
  }
}
