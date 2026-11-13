import api from './client'

export const getCategories = () =>
  api.get('/public/categories').then((r) => r.data)

export const getPublicSettings = () =>
  api.get('/public/settings').then((r) => r.data)
