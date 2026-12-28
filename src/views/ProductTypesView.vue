<script setup>
import { computed, onMounted } from 'vue'
import { useCatalogStore } from '@/store/catalog'
import CrudPage from '@/components/crud/CrudPage.vue'

const { carTypes, productTypes } = useCatalogStore()

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'carTypeId', label: 'Car type', value: (row) => row.carTypeName ?? row.carType?.name ?? carTypes.find(row.carTypeId)?.name },
]
const fields = computed(() => [
  { key: 'name', label: 'Name', required: true },
  { key: 'carTypeId', label: 'Car type', options: carTypes.items, hint: 'Products for this car type can use this product type.' },
])

onMounted(() => carTypes.load())
</script>

<template>
  <CrudPage title="Product types" noun="product type" :collection="productTypes" :columns="columns" :fields="fields" />
</template>
