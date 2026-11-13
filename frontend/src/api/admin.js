import api from './client'

// Auth
export const login = (email, password) =>
  api.post('/admin/auth/login', { email, password }).then((r) => r.data)

export const logout = () =>
  api.post('/admin/auth/logout').then((r) => r.data)

export const getMe = () =>
  api.get('/admin/auth/me').then((r) => r.data)

// Dashboard
export const getDashboardStats = () =>
  api.get('/admin/dashboard/stats').then((r) => r.data)

// Produits
export const adminGetProducts = (params = {}) =>
  api.get('/admin/products', { params }).then((r) => r.data)

export const adminGetProduct = (id) =>
  api.get(`/admin/products/${id}`).then((r) => r.data)

export const adminCreateProduct = (data) =>
  api.post('/admin/products', data).then((r) => r.data)

export const adminUpdateProduct = (id, data) =>
  api.put(`/admin/products/${id}`, data).then((r) => r.data)

export const adminDeleteProduct = (id) =>
  api.delete(`/admin/products/${id}`).then((r) => r.data)

export const adminTogglePublish = (id, isPublished) =>
  api.patch(`/admin/products/${id}/publish`, { is_published: isPublished }).then((r) => r.data)

export const adminToggleAvailability = (id, isAvailable) =>
  api.patch(`/admin/products/${id}/availability`, { is_available: isAvailable }).then((r) => r.data)

export const adminUploadImages = (id, files, setPrimary = false) => {
  const form = new FormData()
  files.forEach((f) => form.append('images[]', f))
  form.append('set_primary', setPrimary ? '1' : '0')
  return api.post(`/admin/products/${id}/images`, form).then((r) => r.data)
}

export const adminDeleteImage = (productId, imageId) =>
  api.delete(`/admin/products/${productId}/images/${imageId}`).then((r) => r.data)

export const adminSetPrimaryImage = (productId, imageId) =>
  api.patch(`/admin/products/${productId}/images/${imageId}/primary`).then((r) => r.data)

export const adminReorderImages = (productId, order) =>
  api.put(`/admin/products/${productId}/images/order`, { order }).then((r) => r.data)

// Catégories
export const adminGetCategories = (params = {}) =>
  api.get('/admin/categories', { params }).then((r) => r.data)

export const adminCreateCategory = (data) => {
  const form = new FormData()
  Object.entries(data).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') form.append(k, v)
  })
  return api.post('/admin/categories', form).then((r) => r.data)
}

export const adminUpdateCategory = (id, data) => {
  const form = new FormData()
  form.append('_method', 'PUT')
  Object.entries(data).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') form.append(k, v)
  })
  return api.post(`/admin/categories/${id}`, form).then((r) => r.data)
}

export const adminDeleteCategory = (id, reassignTo = null) =>
  api.delete(`/admin/categories/${id}`, { params: reassignTo ? { reassign_to: reassignTo } : {} }).then((r) => r.data)

// Paramètres
export const adminGetSettings = () =>
  api.get('/admin/settings').then((r) => r.data)

export const adminUpdateSettings = (settings, files = {}) => {
  const { hero_slides, ...rest } = settings
  const form = new FormData()
  form.append('_method', 'PUT')
  Object.entries(rest).forEach(([k, v]) => form.append(`settings[${k}]`, v ?? ''))
  if (hero_slides !== undefined) form.append('slides', JSON.stringify(hero_slides))
  if (files.logo) form.append('logo', files.logo)
  if (files.hero_image) form.append('hero_image', files.hero_image)
  ;(files.slide_files || []).forEach((f) => form.append('slide_files[]', f))
  return api.post('/admin/settings', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data)
}
