import { http } from './http'
import { createResource, unwrapList } from './resource'

export const productsApi = {
  ...createResource('/Products'),
  lowStock: async () => unwrapList((await http.get('/Products/low-stock')).data),
}
