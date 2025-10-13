import api from './api'

export const listUsers = (params) => api.get('/users', { params }).then((r) => r.data)
export const getUser = (id) => api.get(`/users/${id}`).then((r) => r.data)
export const updateUser = (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data)
export const deleteUser = (id) => api.delete(`/users/${id}`).then((r) => r.data)

export const setUserRole = (id, role) =>
  api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data)
export const createAdmin = (payload) => api.post('/admin/admins', payload).then((r) => r.data)
