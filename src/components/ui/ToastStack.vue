<script setup>
import { CircleAlert, CircleCheck, TriangleAlert, X } from '@lucide/vue'
import { useToastStore } from '@/store/toast'

const toast = useToastStore()
const KINDS = {
  success: { icon: CircleCheck, color: 'text-good' },
  warning: { icon: TriangleAlert, color: 'text-low' },
  error: { icon: CircleAlert, color: 'text-bad' },
}
</script>

<template>
  <div class="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end" aria-live="polite">
    <TransitionGroup name="toast">
      <div
        v-for="item in toast.toasts"
        :key="item.id"
        class="pointer-events-auto mt-2 flex w-full max-w-sm items-start gap-3 rounded-md border border-line bg-panel p-3 shadow-lg shadow-black/15"
      >
        <component :is="KINDS[item.kind].icon" class="mt-0.5 size-5 shrink-0" :class="KINDS[item.kind].color" />
        <p class="min-w-0 flex-1 break-words">{{ item.message }}</p>
        <button class="text-muted hover:text-ink" aria-label="Dismiss" @click="toast.dismiss(item.id)"><X class="size-4" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active, .toast-leave-active, .toast-move { transition: transform 0.2s ease, opacity 0.2s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>
