import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let nextId = 0

  const dismiss = (id) => { toasts.value = toasts.value.filter((toast) => toast.id !== id) }

  function push(kind, message, duration) {
    const id = ++nextId
    toasts.value.push({ id, kind, message })
    setTimeout(() => dismiss(id), duration)
  }

  return {
    toasts,
    dismiss,
    success: (message) => push('success', message, 4000),
    warning: (message) => push('warning', message, 7000),
    error: (message) => push('error', message, 7000),
  }
})
