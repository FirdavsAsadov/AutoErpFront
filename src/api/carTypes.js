import api from './axios'

export const getCarTypes = () => api.get('/CarTypes')
export const createCarType = (data) => api.post('/CarTypes', data)
