import { http } from './http'

export function unwrapList(data) {
  if (Array.isArray(data)) return data
  return data?.items ?? data?.data ?? data?.$values ?? []
}

export function createResource(path, normalize = (row) => row) {
  return {
    list: async () => unwrapList((await http.get(path)).data).map(normalize),
    create: async (body) => (await http.post(path, body)).data,
    update: async (id, body) => (await http.put(`${path}/${id}`, { id, ...body })).data,
    remove: async (id) => { await http.delete(`${path}/${id}`) },
  }
}
