import { ref } from 'vue'
import { defineStore } from 'pinia'
import { PART_BY_KEY, guessPart } from '@/config/carParts'

const STORAGE_KEY = 'autoerp.partMap'

// Entries look like { productId: 1, part: 'engine', position: { x, y, z } }.
// `part: null` records that someone chose to keep the product off the car.
export const usePartMapStore = defineStore('partMap', () => {
  const entries = ref(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))

  function write(next) {
    entries.value = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const unassign = (productId) => write(entries.value.filter((entry) => entry.productId !== productId))

  function assign(productId, part) {
    const others = entries.value.filter((entry) => entry.productId !== productId)
    write([...others, { productId, part, position: PART_BY_KEY[part]?.position ?? null }])
  }

  function partOf(product) {
    const entry = entries.value.find((item) => item.productId === product.id)
    return entry ? entry.part : guessPart(product.name)
  }

  return { entries, assign, unassign, partOf }
})
