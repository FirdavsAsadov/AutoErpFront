<script setup>
import { computed, defineAsyncComponent, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { History, Pencil, Plus, Trash2, TriangleAlert, X } from '@lucide/vue'
import { useCatalogStore } from '@/store/catalog'
import { usePartMapStore } from '@/store/partMap'
import { useProductsStore } from '@/store/products'
import { PART_BY_KEY } from '@/config/carParts'
import { formatMoney, formatNumber } from '@/utils/format'
import ConfirmDelete from '@/components/ui/ConfirmDelete.vue'
import ListState from '@/components/ui/ListState.vue'
import ProductForm from '@/components/ProductForm.vue'

const CarViewer = defineAsyncComponent(() => import('@/components/car/CarViewer.vue'))

const products = useProductsStore()
const partMap = usePartMapStore()
const { productTypes } = useCatalogStore()
const route = useRoute()
const router = useRouter()

const search = ref('')
const typeId = ref('')
const lowOnly = ref(false)
const form = ref(null)
const deleting = ref(null)

// Selection lives in the URL so search, alerts and the dashboard can link straight to it.
const selected = computed(() => products.items.find((product) => String(product.id) === route.query.selected) ?? null)
const partFilter = computed(() => (PART_BY_KEY[route.query.part] ? route.query.part : null))
const activePart = computed(() => partFilter.value ?? (selected.value ? partMap.partOf(selected.value) : null))
const typeIdOf = (product) => product.productTypeId
const typeName = (product) => productTypes.find(product.productTypeId)?.name ?? '–'

const rows = computed(() => {
  const query = search.value.trim().toLowerCase()
  return products.items.filter((product) =>
    (!query || `${product.name} ${product.sku ?? ''}`.toLowerCase().includes(query))
    && (!typeId.value || typeIdOf(product) === typeId.value)
    && (!lowOnly.value || products.isLow(product))
    && (!partFilter.value || partMap.partOf(product) === partFilter.value))
})
const filtered = computed(() => Boolean(search.value || typeId.value || lowOnly.value || partFilter.value))

const caption = computed(() => {
  if (selected.value && partMap.partOf(selected.value) === activePart.value) return selected.value.name
  return activePart.value ? `${PART_BY_KEY[activePart.value].label}, ${rows.value.length} shown` : ''
})

function selectProduct(product) {
  const part = partFilter.value ?? undefined
  router.replace({ query: selected.value?.id === product.id ? { part } : { part, selected: product.id } })
}

function selectPart(part) {
  router.replace({ query: part ? { part } : {} })
}

function clearFilters() {
  search.value = ''
  typeId.value = ''
  lowOnly.value = false
  selectPart(null)
}

function onSaved(id) {
  form.value = null
  if (id != null) router.replace({ query: { selected: id } })
}

async function removeProduct(product) {
  await products.remove(product.id)
  partMap.unassign(product.id)
  router.replace({ query: {} })
}

watch(() => selected.value?.id, async (id) => {
  if (id == null) return
  if (!rows.value.some((product) => product.id === id)) {
    search.value = ''
    typeId.value = ''
    lowOnly.value = false
  }
  await nextTick()
  document.getElementById(`product-${id}`)?.scrollIntoView({ block: 'nearest' })
}, { immediate: true, flush: 'post' })

onMounted(() => productTypes.load())
</script>

<template>
  <div class="mx-auto max-w-[100rem]">
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h1 class="mr-auto text-3xl">Products</h1>
      <button class="btn btn-primary" @click="form = {}"><Plus class="size-4" />Add product</button>
    </div>

    <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_28rem] 2xl:grid-cols-[minmax(0,1fr)_36rem]">
      <aside class="panel overflow-hidden xl:sticky xl:top-19 xl:order-2">
        <CarViewer class="h-72 sm:h-96" :selected-part="activePart" :caption="caption" @select="selectPart" />
        <div class="border-t border-line p-4">
          <template v-if="selected">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-2xl leading-tight">{{ selected.name }}</h2>
                <p class="text-muted">{{ selected.sku }}</p>
              </div>
              <button class="btn-icon -mt-1 -mr-1" aria-label="Clear selection" @click="selectProduct(selected)"><X class="size-4" /></button>
            </div>
            <dl class="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
              <div class="flex justify-between"><dt class="text-muted">In stock</dt><dd class="font-medium tabular-nums" :class="products.isLow(selected) && 'text-low'">{{ formatNumber(selected.stockQuantity) }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Minimum</dt><dd class="font-medium tabular-nums">{{ formatNumber(selected.minStock) }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Purchase</dt><dd class="font-medium tabular-nums">{{ formatMoney(selected.purchasePrice) }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Sale</dt><dd class="font-medium tabular-nums">{{ formatMoney(selected.salePrice) }}</dd></div>
            </dl>
            <p v-if="!partMap.partOf(selected)" class="mt-3 text-muted">This product has no place on the car yet. Edit it to choose one.</p>
            <div class="mt-4 flex gap-2">
              <button class="btn btn-quiet h-9" @click="form = selected"><Pencil class="size-4" />Edit</button>
              <RouterLink class="btn btn-quiet h-9" :to="{ name: 'inventory-logs', query: { product: selected.id } }"><History class="size-4" />Stock history</RouterLink>
            </div>
          </template>
          <p v-else class="text-muted">
            {{ partFilter ? 'Choose a product from the list to see its details.' : 'Choose a product to find it on the car, or click a part to see what you stock for it.' }}
          </p>
        </div>
      </aside>

      <section class="panel min-w-0">
        <div class="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <input v-model="search" type="search" class="field w-full sm:w-56" placeholder="Filter by name or SKU" aria-label="Filter by name or SKU" />
          <select v-model="typeId" class="field w-auto" aria-label="Product type">
            <option value="">All types</option>
            <option v-for="type in productTypes.items" :key="type.id" :value="type.id">{{ type.name }}</option>
          </select>
          <label class="flex h-10 cursor-pointer items-center gap-2 px-1"><input v-model="lowOnly" type="checkbox" class="size-4 accent-(--accent)" />Low stock only</label>
          <button v-if="partFilter" class="btn h-8 bg-signal px-3 text-sm text-[#14222b]" @click="selectPart(null)">{{ PART_BY_KEY[partFilter].label }}<X class="size-3.5" aria-label="Remove part filter" /></button>
          <span v-if="products.loaded" class="ml-auto text-sm text-muted">{{ rows.length }} of {{ products.items.length }}</span>
        </div>

        <div class="relative overflow-x-auto">
          <ListState
            :loading="!products.loaded"
            :error="products.error"
            :empty="!rows.length"
            :empty-text="filtered ? 'No products match these filters.' : 'No products yet. Add the first one.'"
            @retry="products.load()"
          >
            <template #empty><button v-if="filtered" class="btn btn-quiet mt-4" @click="clearFilters">Clear filters</button></template>
            <table class="table-base">
              <thead>
                <tr>
                  <th>Product</th><th class="max-sm:hidden">Type</th><th class="text-right! max-sm:hidden">Purchase</th><th class="text-right!">Sale</th><th class="text-right!">Stock</th>
                  <th><span class="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="product in rows"
                  :id="`product-${product.id}`"
                  :key="product.id"
                  class="cursor-pointer scroll-mt-20 transition-colors"
                  :class="selected?.id === product.id ? 'bg-signal/18' : 'hover:bg-raised'"
                  @click="selectProduct(product)"
                >
                  <td>
                    <button class="text-left font-medium" :aria-pressed="selected?.id === product.id" @click.stop="selectProduct(product)">{{ product.name }}</button>
                    <div class="text-sm text-muted">{{ product.sku }}<span v-if="!product.isActive">, inactive</span></div>
                  </td>
                  <td class="text-muted max-sm:hidden">{{ typeName(product) }}</td>
                  <td class="text-right tabular-nums max-sm:hidden">{{ formatMoney(product.purchasePrice) }}</td>
                  <td class="text-right tabular-nums">{{ formatMoney(product.salePrice) }}</td>
                  <td class="text-right whitespace-nowrap tabular-nums">
                    <span v-if="products.isLow(product)" class="inline-flex items-center gap-1.5 font-semibold text-low" :title="`Minimum is ${product.minStock}`"><TriangleAlert class="size-4" aria-label="Low stock" />{{ formatNumber(product.stockQuantity) }}</span>
                    <template v-else>{{ formatNumber(product.stockQuantity) }}</template>
                  </td>
                  <td class="px-2!">
                    <div class="flex justify-end">
                      <button class="btn-icon" :aria-label="`Edit ${product.name}`" @click.stop="form = product"><Pencil class="size-4" /></button>
                      <button class="btn-icon hover:text-bad" :aria-label="`Delete ${product.name}`" @click.stop="deleting = product"><Trash2 class="size-4" /></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </ListState>
        </div>
      </section>
    </div>

    <ProductForm v-if="form" :product="form.id ? form : null" :initial-part="partFilter" @close="form = null" @saved="onSaved" />
    <ConfirmDelete v-if="deleting" :name="deleting.name" warning="Its inventory logs will be deleted too." :action="() => removeProduct(deleting)" @close="deleting = null" />
  </div>
</template>
