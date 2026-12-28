<script setup>
import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { inventoryLogsApi } from '@/api/inventoryLogs'
import { useCatalogStore } from '@/store/catalog'
import { usePartMapStore } from '@/store/partMap'
import { useProductsStore } from '@/store/products'
import { errorMessage } from '@/utils/errors'
import { formatChange, formatDateTime, formatDay, formatNumber } from '@/utils/format'
import { PART_BY_KEY } from '@/config/carParts'
import BarChart from '@/components/charts/BarChart.vue'
import ListState from '@/components/ui/ListState.vue'

const CarViewer = defineAsyncComponent(() => import('@/components/car/CarViewer.vue'))
const CHART_DAYS = 14

const products = useProductsStore()
const partMap = usePartMapStore()
const { productTypes, reasonTypes } = useCatalogStore()
const router = useRouter()

const logs = ref([])
const logsLoading = ref(true)
const logsError = ref('')

async function loadLogs() {
  logsLoading.value = true
  logsError.value = ''
  try {
    logs.value = (await inventoryLogsApi.list()).sort((a, b) => new Date(b.date) - new Date(a.date))
  } catch (err) {
    logsError.value = errorMessage(err)
  } finally {
    logsLoading.value = false
  }
}

const lowParts = computed(() => [...new Set(products.lowStock.map(partMap.partOf).filter(Boolean))])
const productsLoading = computed(() => !products.loaded && !products.error)

const movement = computed(() => {
  const days = Array.from({ length: CHART_DAYS }, (_, i) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (CHART_DAYS - 1 - i))
    return { date, received: 0, removed: 0 }
  })
  const byDay = new Map(days.map((day) => [day.date.toDateString(), day]))
  for (const log of logs.value) {
    const day = byDay.get(new Date(log.date).toDateString())
    if (day) day[log.change > 0 ? 'received' : 'removed'] += log.change
  }
  return days
})

const stockValue = computed(() => {
  const totals = new Map()
  for (const product of products.items) {
    const name = product.productTypeName ?? product.productType?.name ?? productTypes.find(product.productTypeId)?.name ?? 'No type'
    totals.set(name, (totals.get(name) ?? 0) + product.stockQuantity * product.purchasePrice)
  }
  const sorted = [...totals].sort((a, b) => b[1] - a[1])
  const rest = sorted.slice(7).reduce((sum, [, value]) => sum + value, 0)
  return rest ? [...sorted.slice(0, 7), ['Other', rest]] : sorted
})

const totalValue = computed(() => stockValue.value.reduce((sum, [, value]) => sum + value, 0))
const productName = (log) => log.productName ?? products.byId.get(log.productId)?.name ?? `Product ${log.productId}`

function openPart(part) {
  if (part) router.push({ name: 'products', query: { part } })
}

onMounted(() => {
  loadLogs()
  productTypes.load()
  reasonTypes.load()
})
</script>

<template>
  <div class="mx-auto max-w-7xl space-y-4">
    <h1 class="text-3xl">Dashboard</h1>

    <div class="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <section class="panel relative overflow-hidden">
        <CarViewer class="h-80 sm:h-[26rem]" :low-parts="lowParts" @select="openPart" />
        <p class="border-t border-line px-4 py-2.5 text-muted">
          <template v-if="lowParts.length">
            <span class="mr-1.5 inline-block size-2.5 rounded-sm bg-[#e0561b]" />Orange parts have products low on stock:
            <template v-for="(part, i) in lowParts" :key="part">{{ i ? ', ' : ' ' }}<RouterLink :to="{ name: 'products', query: { part } }" class="font-medium text-ink underline decoration-line underline-offset-3 hover:decoration-current">{{ PART_BY_KEY[part].label }}</RouterLink></template>
          </template>
          <template v-else>Choose a part to see its products.</template>
        </p>
      </section>

      <section class="panel flex flex-col">
        <dl class="grid grid-cols-3 divide-x divide-line border-b border-line">
          <div class="p-4">
            <dt class="text-sm text-muted">Products</dt>
            <dd class="font-display text-3xl font-semibold">{{ products.loaded ? formatNumber(products.items.length) : '–' }}</dd>
          </div>
          <div class="p-4">
            <dt class="text-sm text-muted">Low stock</dt>
            <dd class="font-display text-3xl font-semibold" :class="products.lowStock.length && 'text-low'">{{ products.loaded ? formatNumber(products.lowStock.length) : '–' }}</dd>
          </div>
          <div class="p-4">
            <dt class="text-sm text-muted">Log entries</dt>
            <dd class="font-display text-3xl font-semibold">{{ logsLoading || logsError ? '–' : formatNumber(logs.length) }}</dd>
          </div>
        </dl>
        <h2 class="px-4 pt-4 text-xl">Reorder next</h2>
        <ListState :loading="productsLoading" :error="products.error" :empty="!products.lowStock.length" empty-text="Everything is above its minimum." @retry="products.load()">
          <ul class="max-h-80 flex-1 overflow-y-auto p-2">
            <li v-for="product in products.lowStock" :key="product.id">
              <RouterLink :to="{ name: 'products', query: { selected: product.id } }" class="block rounded-md px-2 py-2 hover:bg-raised">
                <span class="flex justify-between gap-3">
                  <span class="truncate font-medium">{{ product.name }}</span>
                  <span class="shrink-0 text-muted tabular-nums">{{ product.stockQuantity }} of {{ product.minStock }}</span>
                </span>
                <span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-raised">
                  <span class="block h-full rounded-full bg-low" :style="{ width: `${Math.min(100, (product.stockQuantity / (product.minStock || 1)) * 100)}%` }" />
                </span>
              </RouterLink>
            </li>
          </ul>
        </ListState>
      </section>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <section class="panel p-4">
        <h2 class="mb-2 text-xl">Units moved, last {{ CHART_DAYS }} days</h2>
        <ListState :loading="logsLoading" :error="logsError" :empty="!movement.some((day) => day.received || day.removed)" empty-text="No stock moved in this period." @retry="loadLogs">
          <BarChart
            title="Units moved per day"
            stacked
            :labels="movement.map((day) => formatDay(day.date))"
            :series="[
              { label: 'Received', color: '--chart-in', values: movement.map((day) => day.received) },
              { label: 'Removed', color: '--chart-out', values: movement.map((day) => day.removed) },
            ]"
          />
        </ListState>
      </section>
      <section class="panel p-4">
        <h2 class="text-xl">Stock value by product type</h2>
        <p class="mb-2 text-sm text-muted">{{ formatNumber(totalValue) }} in total, at purchase price</p>
        <ListState :loading="productsLoading" :error="products.error" :empty="!stockValue.length" empty-text="Add products to see their value." @retry="products.load()">
          <BarChart
            title="Stock value by product type"
            horizontal
            :labels="stockValue.map(([name]) => name)"
            :series="[{ label: 'Value', color: '--chart-in', values: stockValue.map(([, value]) => value) }]"
          />
        </ListState>
      </section>
    </div>

    <section class="panel overflow-hidden">
      <div class="flex items-baseline justify-between px-4 pt-4 pb-1">
        <h2 class="text-xl">Latest inventory logs</h2>
        <RouterLink :to="{ name: 'inventory-logs' }" class="font-medium text-accent hover:underline">View all logs</RouterLink>
      </div>
      <ListState :loading="logsLoading" :error="logsError" :empty="!logs.length" empty-text="No stock changes recorded yet." @retry="loadLogs">
        <ul class="divide-y divide-line">
          <li v-for="log in logs.slice(0, 6)" :key="log.id" class="grid grid-cols-[3.5rem_1fr_auto] gap-3 px-4 py-2.5">
            <span class="font-semibold tabular-nums" :class="log.change > 0 ? 'text-good' : 'text-low'">{{ formatChange(log.change) }}</span>
            <span class="min-w-0"><span class="font-medium">{{ productName(log) }}</span> <span class="text-muted">{{ log.reason ?? reasonTypes.find(log.reasonTypeId)?.name }}</span></span>
            <span class="text-muted">{{ formatDateTime(log.date) }}</span>
          </li>
        </ul>
      </ListState>
    </section>
  </div>
</template>
