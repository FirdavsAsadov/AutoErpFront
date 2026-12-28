<script setup>
import { useCatalogStore } from '@/store/catalog'
import CrudPage from '@/components/crud/CrudPage.vue'

const { reasonTypes } = useCatalogStore()
</script>

<template>
  <CrudPage
    title="Reason types"
    noun="reason type"
    delete-warning="All inventory logs with this reason will be deleted too."
    :collection="reasonTypes"
    :columns="[{ key: 'name', label: 'Name' }]"
    :fields="[{ key: 'name', label: 'Name', required: true, hint: 'Why stock changed, for example “Sale” or “Damaged”.' }]"
  />
</template>
