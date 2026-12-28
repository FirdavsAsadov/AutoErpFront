<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Boxes, CarFront, ClipboardList, Gauge, LogOut, Menu, MessageSquareText, Moon, Shapes, Sun, Users } from '@lucide/vue'
import { useAuthStore } from '@/store/auth'
import { useProductsStore } from '@/store/products'
import { useThemeStore } from '@/store/theme'
import { useToastStore } from '@/store/toast'
import GlobalSearch from './GlobalSearch.vue'
import LowStockBell from './LowStockBell.vue'

const NAV = [
  { name: 'dashboard', label: 'Dashboard', icon: Gauge },
  { name: 'products', label: 'Products', icon: Boxes },
  { name: 'inventory-logs', label: 'Inventory logs', icon: ClipboardList },
  { name: 'product-types', label: 'Product types', icon: Shapes },
  { name: 'car-types', label: 'Car types', icon: CarFront },
  { name: 'reason-types', label: 'Reason types', icon: MessageSquareText },
  { name: 'users', label: 'Users', icon: Users },
]

const auth = useAuthStore()
const products = useProductsStore()
const theme = useThemeStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

function logout() {
  auth.clear()
  router.push({ name: 'login' })
}

watch(() => route.fullPath, () => { menuOpen.value = false })

onMounted(async () => {
  await products.load()
  const count = products.lowStock.length
  if (count) toast.warning(count === 1 ? `${products.lowStock[0].name} is low on stock` : `${count} products are low on stock`)
})
</script>

<template>
  <div class="min-h-dvh lg:pl-56" @keydown.esc="menuOpen = false">
    <Transition name="fade">
      <div v-if="menuOpen" class="fixed inset-0 z-30 bg-black/50 lg:hidden" @click="menuOpen = false" />
    </Transition>

    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-56 flex-col bg-rail text-[#dbe8ed] transition-[translate,visibility] duration-200 lg:visible lg:translate-x-0"
      :class="menuOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'"
    >
      <RouterLink to="/" class="px-5 pt-5 pb-6 font-display text-2xl font-semibold text-white">AutoERP</RouterLink>
      <nav class="flex-1 space-y-0.5 overflow-y-auto px-2.5" aria-label="Main">
        <RouterLink
          v-for="item in NAV"
          :key="item.name"
          :to="{ name: item.name }"
          class="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-white/8"
          exact-active-class="bg-white/14 font-medium text-white"
        >
          <component :is="item.icon" class="size-4.5" />{{ item.label }}
        </RouterLink>
      </nav>
      <div class="flex items-center gap-2 border-t border-white/12 p-4">
        <span class="min-w-0 flex-1 truncate">{{ auth.username }}</span>
        <button class="flex items-center gap-1.5 rounded px-2 py-1 hover:bg-white/10" @click="logout"><LogOut class="size-4" />Log out</button>
      </div>
    </aside>

    <header class="sticky top-0 z-20 flex h-15 items-center gap-2 border-b border-line bg-panel px-4 lg:px-6">
      <button class="btn-icon -ml-1 shrink-0 lg:hidden" aria-label="Open menu" @click="menuOpen = true"><Menu class="size-5" /></button>
      <GlobalSearch />
      <div class="ml-auto flex shrink-0">
        <LowStockBell />
        <button class="btn-icon" :aria-label="theme.dark ? 'Use light theme' : 'Use dark theme'" @click="theme.toggle()">
          <component :is="theme.dark ? Sun : Moon" class="size-5" />
        </button>
      </div>
    </header>

    <main class="p-4 lg:p-6">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in"><component :is="Component" /></Transition>
      </RouterView>
    </main>
  </div>
</template>
