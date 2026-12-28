<script setup>
defineProps({ label: { type: String, required: true }, hint: { type: String, default: '' } })
</script>

<template>
  <label class="block">
    <span class="mb-1 block font-medium">{{ label }}</span>
    <slot />
    <span v-if="hint" class="mt-1 block text-sm text-muted">{{ hint }}</span>
  </label>
</template>
