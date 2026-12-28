<script setup>
import { computed, onMounted } from 'vue'
import { useCatalogStore } from '@/store/catalog'
import CrudPage from '@/components/crud/CrudPage.vue'

const { carTypes, productTypes } = useCatalogStore()

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'carTypeId', label: 'Car type', value: (row) => carTypes.find(row.carTypeId)?.name },
  { key: 'isActive', label: 'Status', value: (row) => (row.isActive ? 'Active' : 'Inactive') },
]
const fields = computed(() => [
  { key: 'name', label: 'Name', required: true },
  { key: 'carTypeId', label: 'Car type', options: carTypes.items, required: true },
  { key: 'isActive', label: 'Active', type: 'checkbox', default: true },
])

onMounted(() => carTypes.load())
</script>

<template>
  <CrudPage title="Product types" noun="product type" :collection="productTypes" :columns="columns" :fields="fields" delete-warning="All products of this type and their inventory logs will be deleted too." />
</template>
