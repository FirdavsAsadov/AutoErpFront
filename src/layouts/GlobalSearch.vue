<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@lucide/vue'
import { useProductsStore } from '@/store/products'
import { useDismiss } from '@/composables/useDismiss'

const products = useProductsStore()
const router = useRouter()
const root = ref(null)
const input = ref(null)
const query = ref('')
const open = ref(false)
const active = ref(0)

const results = computed(() => {
  const text = query.value.trim().toLowerCase()
  if (!text) return []
  return products.items.filter((item) => `${item.name} ${item.sku ?? ''}`.toLowerCase().includes(text)).slice(0, 8)
})
const showing = computed(() => open.value && Boolean(query.value.trim()))

function choose(product) {
  if (!product) return
  router.push({ name: 'products', query: { selected: product.id } })
  query.value = ''
  open.value = false
  input.value.blur()
}

function move(step) {
  if (results.value.length) active.value = (active.value + step + results.value.length) % results.value.length
}

function onShortcut(event) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    input.value.focus()
  }
}

watch(query, () => { active.value = 0; open.value = true })
useDismiss(root, () => { open.value = false })
onMounted(() => document.addEventListener('keydown', onShortcut))
onBeforeUnmount(() => document.removeEventListener('keydown', onShortcut))
</script>

<template>
  <div ref="root" class="relative w-full max-w-md">
    <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
    <input
      ref="input"
      v-model="query"
      class="field pl-9"
      placeholder="Search products by name or SKU"
      title="Ctrl+K"
      role="combobox"
      aria-label="Search products by name or SKU"
      aria-controls="search-results"
      :aria-expanded="showing"
      :aria-activedescendant="showing && results.length ? `search-result-${active}` : undefined"
      @focus="open = true"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter="choose(results[active])"
    />
    <ul v-if="showing" id="search-results" role="listbox" class="panel absolute inset-x-0 top-full z-30 mt-1 overflow-hidden py-1 shadow-lg shadow-black/15">
      <li
        v-for="(product, i) in results"
        :id="`search-result-${i}`"
        :key="product.id"
        role="option"
        :aria-selected="i === active"
        class="flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2"
        :class="i === active && 'bg-raised'"
        @mouseenter="active = i"
        @click="choose(product)"
      >
        <span class="truncate font-medium">{{ product.name }}</span>
        <span class="shrink-0 text-sm text-muted">{{ product.sku }}</span>
      </li>
      <li v-if="!results.length" class="px-3 py-2 text-muted">No product matches “{{ query }}”.</li>
    </ul>
  </div>
</template>
