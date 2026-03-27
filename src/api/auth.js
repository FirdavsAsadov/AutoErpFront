import api from './axios'

export const login = (credentials) => api.post('/Auth/login', credentials)
