<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { inventoryLogsApi } from '@/api/inventoryLogs'
import { useCatalogStore } from '@/store/catalog'
import { useProductsStore } from '@/store/products'
import { errorMessage } from '@/utils/errors'
import { formatChange, formatDateTime } from '@/utils/format'
import ListState from '@/components/ui/ListState.vue'

const products = useProductsStore()
const { users, reasonTypes } = useCatalogStore()
const route = useRoute()
const router = useRouter()

const logs = ref([])
const loading = ref(true)
const error = ref('')
let latestRequest = 0

const productId = computed(() => route.query.product ?? '')
const userId = computed(() => route.query.user ?? '')

function filterBy(key, value) {
  router.replace({ query: { ...route.query, [key]: value || undefined } })
}

async function load() {
  const request = ++latestRequest
  loading.value = true
  error.value = ''
  try {
    let result
    if (productId.value) result = await inventoryLogsApi.byProduct(productId.value)
    else if (userId.value) result = await inventoryLogsApi.byUser(userId.value)
    else result = await inventoryLogsApi.list()
    if (productId.value && userId.value) result = result.filter((log) => String(log.userId) === userId.value)
    if (request === latestRequest) logs.value = result.sort((a, b) => new Date(b.date) - new Date(a.date))
  } catch (err) {
    if (request === latestRequest) error.value = errorMessage(err)
  } finally {
    if (request === latestRequest) loading.value = false
  }
}

const productName = (log) => log.productName ?? products.byId.get(log.productId)?.name ?? `Product ${log.productId}`
const userName = (log) => log.userName ?? users.find(log.userId)?.username ?? '–'
const reason = (log) => log.reason ?? reasonTypes.find(log.reasonTypeId)?.name ?? '–'

watch([productId, userId], load)
onMounted(() => {
  load()
  users.load()
  reasonTypes.load()
})
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h1 class="mr-auto text-3xl">Inventory logs</h1>
      <select class="field w-full sm:w-56" aria-label="Product" :value="productId" @change="filterBy('product', $event.target.value)">
        <option value="">All products</option>
        <option v-for="product in products.items" :key="product.id" :value="String(product.id)">{{ product.name }}</option>
      </select>
      <select class="field w-full sm:w-44" aria-label="User" :value="userId" @change="filterBy('user', $event.target.value)">
        <option value="">All users</option>
        <option v-for="user in users.items" :key="user.id" :value="String(user.id)">{{ user.username ?? user.userName }}</option>
      </select>
    </div>

    <div class="panel relative overflow-x-auto">
      <ListState
        :loading="loading"
        :error="error"
        :empty="!logs.length"
        :empty-text="productId || userId ? 'No stock changes match these filters.' : 'No stock changes recorded yet.'"
        @retry="load"
      >
        <table class="table-base">
          <thead><tr><th class="text-right!">Change</th><th>Product</th><th>Reason</th><th>User</th><th>When</th></tr></thead>
          <tbody>
            <tr v-for="log in logs" :key="log.id" class="hover:bg-raised">
              <td class="w-24 text-right font-semibold tabular-nums" :class="log.change > 0 ? 'text-good' : 'text-low'">{{ formatChange(log.change) }}</td>
              <td class="font-medium">{{ productName(log) }}</td>
              <td class="text-muted">{{ reason(log) }}</td>
              <td class="text-muted">{{ userName(log) }}</td>
              <td class="whitespace-nowrap text-muted">{{ formatDateTime(log.date) }}</td>
            </tr>
          </tbody>
        </table>
      </ListState>
    </div>
  </div>
</template>
