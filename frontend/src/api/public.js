import api from './client'

export const getProducts = (params = {}) =>
  api.get('/public/products', { params }).then((r) => r.data)

export const getProduct = (slug) =>
  api.get(`/public/products/${slug}`).then((r) => r.data)

export const getFeaturedProducts = (type = 'recent') =>
  api.get('/public/products/featured', { params: { type } }).then((r) => r.data)

export const getPromotions = () =>
  api.get('/public/products/promotions').then((r) => r.data)
