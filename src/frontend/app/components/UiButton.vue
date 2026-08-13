<script setup lang="ts">
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  type?: 'button' | 'submit'
  size?: 'sm' | 'md'
  loading?: boolean
  disabled?: boolean
  icon?: boolean
}>(), {
  variant: 'primary',
  type: 'button',
  size: 'md',
  loading: false,
  disabled: false,
  icon: false,
})

const buttonRef = ref<HTMLButtonElement | null>(null)

function focus() {
  buttonRef.value?.focus()
}

defineExpose({ focus })

defineEmits<{
  click: [event: MouseEvent]
}>()

const classes = computed(() => {
  const base = [
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
    'disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]',
    'select-none',
  ]

  if (props.icon) {
    base.push('h-11 w-11 shrink-0')
  } else {
    base.push(props.size === 'sm' ? 'h-9 px-3 text-sm' : 'h-11 px-4 text-sm')
  }

  const variants = {
    primary: 'bg-primary text-white shadow-sm hover:bg-primary-hover',
    secondary: 'border border-line bg-surface text-ink hover:bg-surface-muted',
    danger: 'bg-danger text-white shadow-sm hover:bg-danger-hover',
    ghost: 'text-ink-soft hover:bg-surface-muted hover:text-ink',
  }

  base.push(variants[props.variant])

  return base
})
</script>

<template>
  <button
    ref="buttonRef"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    :class="classes"
    @click="$emit('click', $event)"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
