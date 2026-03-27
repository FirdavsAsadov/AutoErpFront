import api from './axios'

export const getProductTypes = () => api.get('/ProductTypes')
export const createProductType = (data) => api.post('/ProductTypes', data)
