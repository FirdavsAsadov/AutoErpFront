import api from './axios'

export const getUsers = () => api.get('/Users')
export const createUser = (data) => api.post('/Users', data)
