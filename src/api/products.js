import api from './axios'

export const getProducts = () => api.get('/Products')
export const createProduct = (data) => api.post('/Products', data)
