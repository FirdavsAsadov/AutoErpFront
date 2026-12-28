import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5227'
export const TOKEN_KEY = 'autoerp.token'

export const http = axios.create({ baseURL: `${API_URL}/api`, timeout: 15000 })

let unauthorizedHandler = () => {}
export const onUnauthorized = (handler) => { unauthorizedHandler = handler }

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 from the login call means wrong credentials, not an expired session.
    if (error.response?.status === 401 && !error.config.url.endsWith('/Auth/login')) unauthorizedHandler()
    return Promise.reject(error)
  },
)
