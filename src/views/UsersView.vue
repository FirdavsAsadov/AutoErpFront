<script setup>
import { useCatalogStore } from '@/store/catalog'
import CrudPage from '@/components/crud/CrudPage.vue'

const { users } = useCatalogStore()

const columns = [
  { key: 'username', label: 'Username', value: (row) => row.username ?? row.userName },
  { key: 'role', label: 'Role', value: (row) => row.roleName ?? row.role?.name ?? row.role },
]
const fields = [
  { key: 'username', label: 'Username', required: true },
  { key: 'password', label: 'Password', type: 'password', required: (isEditing) => !isEditing, hint: 'When editing, leave empty to keep the current password.' },
]
</script>

<template>
  <CrudPage title="Users" noun="user" name-key="username" :collection="users" :columns="columns" :fields="fields" />
</template>
