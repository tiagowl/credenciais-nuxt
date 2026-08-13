<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'primary'
}>(), {
  variant: 'default',
})

const classes = computed(() => {
  const map = {
    default: 'bg-surface-muted text-ink-soft',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    danger: 'bg-danger-soft text-danger',
    primary: 'bg-primary-soft text-primary',
  }
  return map[props.variant]
})
</script>

<template>
  <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium" :class="classes">
    <slot />
  </span>
</template>
