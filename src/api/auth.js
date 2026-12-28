import { http } from './http'

export const authApi = {
  login: async (credentials) => (await http.post('/Auth/login', credentials)).data,
}
