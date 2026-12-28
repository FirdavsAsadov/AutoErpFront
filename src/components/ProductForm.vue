<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useCatalogStore } from '@/store/catalog'
import { usePartMapStore } from '@/store/partMap'
import { useProductsStore } from '@/store/products'
import { useToastStore } from '@/store/toast'
import { CAR_PARTS, guessPart } from '@/config/carParts'
import { errorMessage } from '@/utils/errors'
import FormField from './ui/FormField.vue'
import ModalDialog from './ui/ModalDialog.vue'

const props = defineProps({
  product: { type: Object, default: null },
  initialPart: { type: String, default: null },
})
const emit = defineEmits(['close', 'saved'])

const { carTypes, productTypes } = useCatalogStore()
const products = useProductsStore()
const partMap = usePartMapStore()
const toast = useToastStore()

const source = props.product ?? {}
const today = new Date().toLocaleDateString('sv')
// The backend stores year 1 when no purchase date was sent.
const purchasedOn = source.lastPurchaseDate?.startsWith('0001') ? today : (source.lastPurchaseDate?.slice(0, 10) ?? today)
const form = reactive({
  name: source.name ?? '',
  sku: source.sku ?? '',
  carTypeId: '',
  productTypeId: source.productTypeId ?? '',
  purchasePrice: source.purchasePrice ?? '',
  salePrice: source.salePrice ?? '',
  stockQuantity: source.stockQuantity ?? 0,
  minStock: source.minStock ?? 0,
  lastPurchaseDate: purchasedOn,
  isActive: source.isActive ?? true,
})
const chosenPart = ref(props.product ? (partMap.partOf(props.product) ?? '') : props.initialPart)
const part = computed({
  get: () => chosenPart.value ?? guessPart(form.name) ?? '',
  set: (value) => { chosenPart.value = value },
})
const busy = ref(false)
const error = ref('')

// Types without a carTypeId fit every car, so they always stay available.
const availableTypes = computed(() =>
  productTypes.items.filter((type) => !form.carTypeId || !type.carTypeId || type.carTypeId === form.carTypeId),
)
const sellsAtLoss = computed(() => form.salePrice !== '' && form.purchasePrice !== '' && form.salePrice < form.purchasePrice)

function onCarTypeChange() {
  if (!availableTypes.value.some((type) => type.id === form.productTypeId)) form.productTypeId = ''
}

async function save() {
  busy.value = true
  error.value = ''
  // The car type only narrows the product type list. The date needs a time zone or PostgreSQL rejects it.
  const { carTypeId, ...fields } = form
  const body = { ...fields, lastPurchaseDate: `${form.lastPurchaseDate}T00:00:00Z` }
  try {
    const id = await products.save(source.id, body)
    if (id != null) partMap.assign(id, part.value || null)
    toast.success(`${source.id ? 'Saved' : 'Added'} ${form.name}`)
    emit('saved', id)
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  await Promise.all([carTypes.load(), productTypes.load()])
  if (!form.carTypeId) form.carTypeId = productTypes.find(form.productTypeId)?.carTypeId ?? ''
})
</script>

<template>
  <ModalDialog :title="source.id ? 'Edit product' : 'Add product'" wide @close="emit('close')">
    <form class="p-5" @submit.prevent="save">
      <div class="grid gap-4 sm:grid-cols-2">
        <FormField label="Name"><input v-model.trim="form.name" class="field" required /></FormField>
        <FormField label="SKU"><input v-model.trim="form.sku" class="field" required /></FormField>
        <FormField label="Car type">
          <select v-model="form.carTypeId" class="field" @change="onCarTypeChange">
            <option value="">Any car</option>
            <option v-for="type in carTypes.items" :key="type.id" :value="type.id">{{ type.name }}</option>
          </select>
        </FormField>
        <FormField label="Product type" :hint="availableTypes.length || productTypes.loading ? '' : 'No product types fit this car type yet.'">
          <select v-model="form.productTypeId" class="field" required>
            <option value="" disabled>Choose…</option>
            <option v-for="type in availableTypes" :key="type.id" :value="type.id">{{ type.name }}</option>
          </select>
        </FormField>
        <FormField label="Purchase price"><input v-model.number="form.purchasePrice" class="field" type="number" min="0" step="0.01" required /></FormField>
        <FormField label="Sale price" :hint="sellsAtLoss ? 'This is below the purchase price.' : ''"><input v-model.number="form.salePrice" class="field" type="number" min="0" step="0.01" required /></FormField>
        <FormField label="In stock"><input v-model.number="form.stockQuantity" class="field" type="number" min="0" step="1" required /></FormField>
        <FormField label="Minimum stock" hint="You are alerted when stock falls to this level."><input v-model.number="form.minStock" class="field" type="number" min="0" step="1" required /></FormField>
        <FormField label="Last purchase"><input v-model="form.lastPurchaseDate" class="field" type="date" required /></FormField>
        <label class="flex items-center gap-2 self-center font-medium sm:pt-5"><input v-model="form.isActive" type="checkbox" class="size-4 accent-(--accent)" />Active, include in low stock alerts</label>
        <FormField class="sm:col-span-2" label="Place on the car" hint="Suggested from the name. This is saved in this browser only.">
          <select v-model="part" class="field">
            <option value="">Not shown on the car</option>
            <option v-for="item in CAR_PARTS" :key="item.key" :value="item.key">{{ item.label }}</option>
          </select>
        </FormField>
      </div>
      <p v-if="carTypes.error || productTypes.error" class="mt-4 text-bad" role="alert">{{ carTypes.error || productTypes.error }}</p>
      <p v-if="error" class="mt-4 text-bad" role="alert">{{ error }}</p>
      <div class="mt-5 flex justify-end gap-2">
        <button type="button" class="btn btn-quiet" @click="emit('close')">Cancel</button>
        <button class="btn btn-primary" :disabled="busy">{{ busy ? 'Saving…' : source.id ? 'Save' : 'Add product' }}</button>
      </div>
    </form>
  </ModalDialog>
</template>
