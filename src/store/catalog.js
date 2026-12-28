import { reactive } from 'vue'
import { defineStore } from 'pinia'
import { carTypesApi } from '@/api/carTypes'
import { productTypesApi } from '@/api/productTypes'
import { reasonTypesApi } from '@/api/reasonTypes'
import { usersApi } from '@/api/users'
import { errorMessage } from '@/utils/errors'

function createCollection(api) {
  const collection = reactive({
    items: [],
    loading: false,
    loaded: false,
    error: '',
    async load() {
      collection.loading = true
      collection.error = ''
      try {
        collection.items = await api.list()
        collection.loaded = true
      } catch (err) {
        collection.error = errorMessage(err)
      } finally {
        collection.loading = false
      }
    },
    async save(id, body) {
      await (id ? api.update(id, body) : api.create(body))
      await collection.load()
    },
    async remove(id) {
      await api.remove(id)
      await collection.load()
    },
    find: (id) => collection.items.find((item) => item.id === id),
  })
  return collection
}

export const useCatalogStore = defineStore('catalog', () => ({
  carTypes: createCollection(carTypesApi),
  productTypes: createCollection(productTypesApi),
  reasonTypes: createCollection(reasonTypesApi),
  users: createCollection(usersApi),
}))
