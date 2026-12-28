<script setup>
import { ref } from 'vue'
import { Bell } from '@lucide/vue'
import { useProductsStore } from '@/store/products'
import { useDismiss } from '@/composables/useDismiss'

const products = useProductsStore()
const root = ref(null)
const open = ref(false)
useDismiss(root, () => { open.value = false })
</script>

<template>
  <div ref="root" class="relative">
    <button
      class="btn-icon relative"
      :aria-label="`${products.lowStock.length} products low on stock`"
      :aria-expanded="open"
      @click="open = !open"
    >
      <Bell class="size-5" />
      <span v-if="products.lowStock.length" class="absolute -top-0.5 -right-0.5 min-w-4.5 rounded-full bg-low px-1 text-center text-xs leading-4.5 font-semibold text-panel">
        {{ products.lowStock.length }}
      </span>
    </button>
    <Transition name="fade">
      <div v-if="open" class="panel absolute top-full -right-12 z-30 mt-1 w-80 max-w-[calc(100vw-2rem)] shadow-lg shadow-black/15 sm:right-0">
        <h2 class="border-b border-line px-4 py-2.5 text-lg">Low on stock</h2>
        <ul v-if="products.lowStock.length" class="max-h-80 overflow-y-auto py-1">
          <li v-for="product in products.lowStock" :key="product.id">
            <RouterLink
              :to="{ name: 'products', query: { selected: product.id } }"
              class="flex justify-between gap-3 px-4 py-2 hover:bg-raised"
              @click="open = false"
            >
              <span class="truncate">{{ product.name }}</span>
              <span class="shrink-0 font-medium text-low tabular-nums">{{ product.stockQuantity }} of {{ product.minStock }}</span>
            </RouterLink>
          </li>
        </ul>
        <p v-else class="px-4 py-5 text-muted">Everything is above its minimum.</p>
      </div>
    </Transition>
  </div>
</template>
