<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">Products</h2>
      <button class="btn-primary" @click="showForm = !showForm">
        {{ showForm ? 'Cancel' : '+ Add Product' }}
      </button>
    </div>

    <div v-if="showForm" class="form-card">
      <h3 class="form-title">New Product</h3>
      <form @submit.prevent="handleCreate" class="inline-form">
        <div class="field">
          <label>Name</label>
          <input v-model="form.name" type="text" placeholder="Product name" required />
        </div>
        <div class="field">
          <label>Product Type ID</label>
          <input v-model.number="form.productTypeId" type="number" placeholder="Product type ID" />
        </div>
        <div class="field">
          <label>Car Type ID</label>
          <input v-model.number="form.carTypeId" type="number" placeholder="Car type ID" />
        </div>
        <div class="field">
          <label>Stock</label>
          <input v-model.number="form.stock" type="number" placeholder="Initial stock" />
        </div>
        <div class="field">
          <label>Price</label>
          <input v-model.number="form.price" type="number" step="0.01" placeholder="Price" />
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
            <th>Product Type</th>
            <th>Car Type</th>
            <th>Stock</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.productTypeName ?? item.productTypeId ?? '-' }}</td>
            <td>{{ item.carTypeName ?? item.carTypeId ?? '-' }}</td>
            <td>{{ item.stock ?? '-' }}</td>
            <td>{{ item.price != null ? item.price.toFixed(2) : '-' }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="state-msg">No products found.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProducts, createProduct } from '../api/products'

const items = ref([])
const loading = ref(false)
const error = ref('')
const showForm = ref(false)
const form = ref({ name: '', productTypeId: null, carTypeId: null, stock: null, price: null })
const creating = ref(false)
const createError = ref('')

async function fetchItems() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getProducts()
    items.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load products.'
  } finally {
    loading.value = false
  }
}

async function handleCreate() {
  creating.value = true
  createError.value = ''
  try {
    const payload = { name: form.value.name }
    if (form.value.productTypeId != null) payload.productTypeId = form.value.productTypeId
    if (form.value.carTypeId != null) payload.carTypeId = form.value.carTypeId
    if (form.value.stock != null) payload.stock = form.value.stock
    if (form.value.price != null) payload.price = form.value.price
    await createProduct(payload)
    form.value = { name: '', productTypeId: null, carTypeId: null, stock: null, price: null }
    showForm.value = false
    await fetchItems()
  } catch (err) {
    createError.value = err.response?.data?.message || 'Failed to create product.'
  } finally {
    creating.value = false
  }
}

onMounted(fetchItems)
</script>

<style scoped src="../assets/views.css"></style>
