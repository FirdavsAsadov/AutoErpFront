import { createResource } from './resource'

const resource = createResource('/ProductTypes')

export const productTypesApi = {
  ...resource,
  list: async () => (await resource.list()).filter((type) => !type.isDeleted),
  // The backend overwrites isDeleted on every update, so it has to be sent.
  update: (id, body) => resource.update(id, { ...body, isDeleted: false }),
}
