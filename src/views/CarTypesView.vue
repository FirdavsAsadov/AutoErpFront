<script setup>
import { useCatalogStore } from '@/store/catalog'
import CrudPage from '@/components/crud/CrudPage.vue'

const { carTypes } = useCatalogStore()
</script>

<template>
  <CrudPage
    title="Car types"
    noun="car type"
    :collection="carTypes"
    :columns="[{ key: 'name', label: 'Name' }]"
    :fields="[{ key: 'name', label: 'Name', required: true }]"
  />
</template>
