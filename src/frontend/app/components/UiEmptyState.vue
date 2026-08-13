<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title?: string
  description?: string
  iconClass?: string
}>(), {
  icon: 'info',
  title: 'Nada por aqui ainda',
  description: '',
  iconClass: 'text-ink-soft',
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-surface-strong px-6 py-12 text-center">
    <span class="inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted" :class="iconClass">
      <UiIcon :name="icon" :size="26" />
    </span>
    <div class="space-y-1">
      <h3 class="text-base font-semibold text-ink">{{ title }}</h3>
      <p v-if="description" class="mx-auto max-w-sm text-sm text-ink-soft">{{ description }}</p>
    </div>
    <div v-if="$slots.default" class="mt-1">
      <slot />
    </div>
  </div>
</template>
