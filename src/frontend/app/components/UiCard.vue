<script setup lang="ts">
withDefaults(defineProps<{
  interactive?: boolean
}>(), {
  interactive: true,
})
</script>

<template>
  <div
    class="rounded-xl border border-line bg-surface-strong p-5 shadow-sm transition-all duration-150"
    :class="interactive ? 'hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-within:ring-2 focus-within:ring-primary/40' : ''"
  >
    <slot />
  </div>
</template>
