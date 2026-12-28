<script setup>
import { ref } from 'vue'
import { useToastStore } from '@/store/toast'
import { errorMessage } from '@/utils/errors'
import ModalDialog from './ModalDialog.vue'

const props = defineProps({
  name: { type: String, required: true },
  warning: { type: String, default: '' },
  action: { type: Function, required: true },
})
const emit = defineEmits(['close'])
const toast = useToastStore()
const busy = ref(false)
const error = ref('')

async function confirm() {
  busy.value = true
  error.value = ''
  try {
    await props.action()
    toast.success(`Deleted ${props.name}`)
    emit('close')
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <ModalDialog :title="`Delete ${name}?`" @close="emit('close')">
    <div class="p-5">
      <p>{{ warning }} This can't be undone.</p>
      <p v-if="error" class="mt-3 text-bad" role="alert">{{ error }}</p>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn btn-quiet" @click="emit('close')">Keep it</button>
        <button class="btn btn-danger" :disabled="busy" @click="confirm">{{ busy ? 'Deleting…' : 'Delete' }}</button>
      </div>
    </div>
  </ModalDialog>
</template>
