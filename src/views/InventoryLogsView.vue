<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">Inventory Logs</h2>
    </div>

    <div class="table-card">
      <div v-if="loading" class="state-msg">Loading...</div>
      <div v-else-if="error" class="error-msg">{{ error }}</div>
      <table v-else-if="items.length" class="data-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col">{{ col }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in items" :key="idx">
            <td v-for="col in columns" :key="col">{{ item[colKey(col)] ?? '-' }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="state-msg">No inventory logs found.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getInventoryLogs } from '../api/inventoryLogs'

const items = ref([])
const loading = ref(false)
const error = ref('')
const columns = ref([])

function colKey(col) {
  return col.charAt(0).toLowerCase() + col.slice(1)
}

async function fetchItems() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getInventoryLogs()
    items.value = data
    if (data.length > 0) {
      columns.value = Object.keys(data[0]).map((k) => k.charAt(0).toUpperCase() + k.slice(1))
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load inventory logs.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchItems)
</script>

<style scoped src="../assets/views.css"></style>
