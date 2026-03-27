import api from './axios'

export const getReasonTypes = () => api.get('/ReasonTypes')
export const createReasonType = (data) => api.post('/ReasonTypes', data)
