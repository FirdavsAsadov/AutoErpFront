<script setup>
defineProps({ rows: { type: Number, default: 6 } })
</script>

<template>
  <div class="space-y-4 p-4" role="status" aria-label="Loading">
    <div v-for="n in rows" :key="n" class="flex animate-pulse gap-4">
      <div class="h-5 flex-[3] rounded bg-raised" />
      <div class="h-5 flex-[2] rounded bg-raised" />
      <div class="h-5 flex-1 rounded bg-raised" />
    </div>
  </div>
</template>
