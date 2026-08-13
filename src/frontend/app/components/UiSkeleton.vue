<script setup lang="ts">
withDefaults(defineProps<{
  lines?: number
}>(), {
  lines: 3,
})
</script>

<template>
  <div class="space-y-3" aria-hidden="true">
    <div v-for="i in lines" :key="i" class="h-20 animate-pulse rounded-xl bg-surface-muted" />
  </div>
</template>
