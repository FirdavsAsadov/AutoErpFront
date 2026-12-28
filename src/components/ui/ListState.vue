<script setup>
import SkeletonRows from './SkeletonRows.vue'

defineProps({
  loading: Boolean,
  error: { type: String, default: '' },
  empty: Boolean,
  emptyText: { type: String, default: 'Nothing here yet.' },
})
defineEmits(['retry'])
</script>

<template>
  <div v-if="error" class="p-8 text-center" role="alert">
    <p class="mx-auto max-w-md text-bad">{{ error }}</p>
    <button class="btn btn-quiet mt-4" @click="$emit('retry')">Try again</button>
  </div>
  <SkeletonRows v-else-if="loading" />
  <div v-else-if="empty" class="p-8 text-center text-muted">
    <p>{{ emptyText }}</p>
    <slot name="empty" />
  </div>
  <slot v-else />
</template>
