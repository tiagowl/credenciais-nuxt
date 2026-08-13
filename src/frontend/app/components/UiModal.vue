<script setup lang="ts">
const open = defineModel<boolean>({ default: false })

const props = withDefaults(defineProps<{
  title?: string
  size?: 'sm' | 'md'
}>(), {
  size: 'md',
})

const dialogRef = ref<HTMLElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    open.value = false
    return
  }

  if (event.key === 'Tab' && dialogRef.value) {
    const focusables = dialogRef.value.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    if (focusables.length === 0) return

    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    if (first === undefined || last === undefined) return

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

function focusInicial() {
  nextTick(() => {
    const primeiro = dialogRef.value?.querySelector<HTMLElement>('input, button')
    if (primeiro) primeiro.focus()
  })
}

watch(open, (aberto) => {
  if (aberto) {
    document.body.style.overflow = 'hidden'
    focusInicial()
    window.addEventListener('keydown', onKeydown)
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4" @click.self="open = false">
        <Transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-4 scale-[0.98]"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 translate-y-4 scale-[0.98]"
        >
          <div
            ref="dialogRef"
            role="dialog"
            aria-modal="true"
            :aria-label="title"
            class="w-full rounded-t-2xl bg-surface-strong shadow-xl sm:rounded-xl"
            :class="size === 'sm' ? 'sm:max-w-md' : 'sm:max-w-lg'"
          >
            <header class="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
              <h2 class="text-base font-semibold text-ink">{{ title }}</h2>
              <button
                type="button"
                class="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
                aria-label="Fechar"
                @click="open = false"
              >
                <UiIcon name="close" :size="18" />
              </button>
            </header>

            <div class="px-5 py-4">
              <slot />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
