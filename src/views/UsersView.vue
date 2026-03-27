<template>
  <div>
    <div class="page-header">
      <h2 class="page-title">Users</h2>
      <button class="btn-primary" @click="showForm = !showForm">
        {{ showForm ? 'Cancel' : '+ Add User' }}
      </button>
    </div>

    <div v-if="showForm" class="form-card">
      <h3 class="form-title">New User</h3>
      <form @submit.prevent="handleCreate" class="inline-form">
        <div class="field">
          <label>Username</label>
          <input v-model="form.username" type="text" placeholder="Username" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input v-model="form.password" type="password" placeholder="Password" required />
        </div>
        <div class="field">
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="Email (optional)" />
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
            <th>Username</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.username }}</td>
            <td>{{ item.email ?? '-' }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="state-msg">No users found.</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getUsers, createUser } from '../api/users'

const items = ref([])
const loading = ref(false)
const error = ref('')
const showForm = ref(false)
const form = ref({ username: '', password: '', email: '' })
const creating = ref(false)
const createError = ref('')

async function fetchItems() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getUsers()
    items.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load users.'
  } finally {
    loading.value = false
  }
}

async function handleCreate() {
  creating.value = true
  createError.value = ''
  try {
    const payload = { username: form.value.username, password: form.value.password }
    if (form.value.email) payload.email = form.value.email
    await createUser(payload)
    form.value = { username: '', password: '', email: '' }
    showForm.value = false
    await fetchItems()
  } catch (err) {
    createError.value = err.response?.data?.message || 'Failed to create user.'
  } finally {
    creating.value = false
  }
}

onMounted(fetchItems)
</script>

<style scoped src="../assets/views.css"></style>
