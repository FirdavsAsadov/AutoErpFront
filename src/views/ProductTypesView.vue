<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">Product Types</h2>
      <button class="btn-primary" @click="showForm = !showForm">
        {{ showForm ? 'Cancel' : '+ Add Product Type' }}
      </button>
    </div>

    <div v-if="showForm" class="form-card">
      <h3 class="form-title">New Product Type</h3>
      <form @submit.prevent="handleCreate" class="inline-form">
        <div class="field">
          <label>Name</label>
          <input v-model="newName" type="text" placeholder="Product type name" required />
        </div>
        <div v-if="createError" class="error-msg">{{ createError }}</div>
        <button type="submit" class="btn-primary" :disabled="creating">
          {{ creating ? 'Saving...' : 'Save' }}
        </button>
      </form>
    </div>

    <div class="table-card">
      <div v-if="loading" class="state-msg">Loading...</div>
      <div v-else-if="error" class="error-msg">{{ error }}</div>
      <table v-else-if="items.length" class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="state-msg">No product types found.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProductTypes, createProductType } from '../api/productTypes'

const items = ref([])
const loading = ref(false)
const error = ref('')
const showForm = ref(false)
const newName = ref('')
const creating = ref(false)
const createError = ref('')

async function fetchItems() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getProductTypes()
    items.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load product types.'
  } finally {
    loading.value = false
  }
}

async function handleCreate() {
  creating.value = true
  createError.value = ''
  try {
    await createProductType({ name: newName.value })
    newName.value = ''
    showForm.value = false
    await fetchItems()
  } catch (err) {
    createError.value = err.response?.data?.message || 'Failed to create product type.'
  } finally {
    creating.value = false
  }
}

onMounted(fetchItems)
</script>

<style scoped src="../assets/views.css"></style>
