<script setup>
import { onMounted, ref } from 'vue'
import { X } from '@lucide/vue'

defineProps({ title: { type: String, required: true }, wide: Boolean })
const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto max-h-[90dvh] w-[calc(100%-2rem)] rounded-lg border border-line bg-panel p-0 text-ink backdrop:bg-black/50"
    :class="wide ? 'max-w-2xl' : 'max-w-md'"
    :aria-label="title"
    @cancel.prevent="emit('close')"
  >
    <header class="flex items-center justify-between border-b border-line px-5 py-3">
      <h2 class="text-xl">{{ title }}</h2>
      <button type="button" class="btn-icon -mr-2" aria-label="Close" @click="emit('close')"><X class="size-5" /></button>
    </header>
    <slot />
  </dialog>
</template>

<style scoped>
dialog[open] { animation: open 0.16s ease-out; }
@keyframes open { from { opacity: 0; transform: translateY(8px); } }
</style>
