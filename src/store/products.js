import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { productsApi } from '@/api/products'
import { errorMessage } from '@/utils/errors'

export const useProductsStore = defineStore('products', () => {
  const items = ref([])
  const lowStock = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref('')

  const byId = computed(() => new Map(items.value.map((product) => [product.id, product])))
  const lowIds = computed(() => new Set(lowStock.value.map((product) => product.id)))
  const isLow = (product) => lowIds.value.has(product.id)

  async function load() {
    loading.value = true
    error.value = ''
    try {
      ;[items.value, lowStock.value] = await Promise.all([productsApi.list(), productsApi.lowStock()])
      loaded.value = true
    } catch (err) {
      error.value = errorMessage(err)
    } finally {
      loading.value = false
    }
  }

  async function save(id, body) {
    const result = id ? await productsApi.update(id, body) : await productsApi.create(body)
    await load()
    return id ?? result?.id ?? items.value.find((product) => product.sku === body.sku)?.id
  }

  async function remove(id) {
    await productsApi.remove(id)
    await load()
  }

  return { items, lowStock, loading, loaded, error, byId, isLow, load, save, remove }
})
