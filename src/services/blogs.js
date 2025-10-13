import api from './api'

export const listBlogs = (params) => api.get('/blogs', { params }).then((r) => r.data)
export const getBlog = (id) => api.get(`/blogs/${id}`).then((r) => r.data)
export const createBlog = (payload) => api.post('/blogs', payload).then((r) => r.data)
export const updateBlog = (id, payload) => api.put(`/blogs/${id}`, payload).then((r) => r.data)
export const deleteBlog = (id) => api.delete(`/blogs/${id}`).then((r) => r.data)
export const likeBlog = (id) => api.post(`/blogs/${id}/like`).then((r) => r.data)
export const addComment = (id, payload) =>
  api.post(`/blogs/${id}/comments`, payload).then((r) => r.data)
export const deleteComment = (id, commentId) =>
  api.delete(`/blogs/${id}/comments/${commentId}`).then((r) => r.data)
