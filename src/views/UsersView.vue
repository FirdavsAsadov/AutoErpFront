<script setup>
import { useCatalogStore } from '@/store/catalog'
import { formatDateTime } from '@/utils/format'
import CrudPage from '@/components/crud/CrudPage.vue'

const { users } = useCatalogStore()

const columns = [
  { key: 'username', label: 'Username' },
  { key: 'createdOn', label: 'Added', value: (row) => formatDateTime(row.createdOn) },
]
const fields = [
  { key: 'username', label: 'Username', required: true },
  { key: 'password', label: 'Password', type: 'password', required: true, hint: 'Saving always sets the password, so enter it even when you only change the username.' },
]
</script>

<template>
  <CrudPage title="Users" noun="user" name-key="username" :collection="users" :columns="columns" :fields="fields" delete-warning="All inventory logs recorded by this user will be deleted too." />
</template>
