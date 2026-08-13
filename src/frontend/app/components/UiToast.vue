<script setup lang="ts">
const toast = useToast()

const config = {
  success: { icon: 'check', classes: 'border-success bg-success-soft text-success' },
  error: { icon: 'alert', classes: 'border-danger bg-danger-soft text-danger' },
  info: { icon: 'info', classes: 'border-line bg-surface-strong text-ink' },
} as const

function classes(tipo: keyof typeof config) {
  return config[tipo].classes
}

function icon(tipo: keyof typeof config) {
  return config[tipo].icon
}
</script>

<template>
  <Teleport to="body">
    <div
      class="pointer-events-none fixed left-1/2 top-4 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      <TransitionGroup
        enter-active-class="transition-all duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-3"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-3"
      >
        <div
          v-for="item in toast.toasts"
          :key="item.id"
          class="pointer-events-auto flex w-full items-center gap-2.5 rounded-lg border px-4 py-3 shadow-md"
          :class="classes(item.type)"
        >
          <UiIcon :name="icon(item.type)" :size="18" class="shrink-0" />
          <span class="flex-1 text-sm font-medium">{{ item.message }}</span>
          <button
            type="button"
            class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-black/5"
            aria-label="Dispensar notificação"
            @click="toast.dismiss(item.id)"
          >
            <UiIcon name="close" :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
