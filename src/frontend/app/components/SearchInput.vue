<script setup lang="ts">
const model = defineModel<string>({ default: '' })

const emit = defineEmits<{
  submit: [termo: string]
}>()

const props = withDefaults(defineProps<{
  placeholder?: string
  label?: string
  autofocus?: boolean
}>(), {
  placeholder: 'Buscar por nome...',
  label: 'Buscar chaves',
  autofocus: false,
})

const inputRef = ref<HTMLInputElement | null>(null)
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function onInput(event: Event) {
  const termo = (event.target as HTMLInputElement).value
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('submit', termo.trim())
  }, 300)
}

function limpar() {
  model.value = ''
  emit('submit', '')
  inputRef.value?.focus()
}

function focus() {
  inputRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="relative">
    <div class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-soft">
      <UiIcon name="search" :size="18" />
    </div>

    <input
      ref="inputRef"
      v-model="model"
      type="search"
      :placeholder="placeholder"
      :autofocus="autofocus"
      :aria-label="label"
      class="h-11 w-full rounded-lg border border-line bg-surface-strong pl-10 pr-10 text-sm text-ink shadow-sm placeholder:text-ink-soft/50 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      @input="onInput"
    />

    <button
      v-if="model"
      type="button"
      class="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-soft transition-colors hover:text-ink"
      aria-label="Limpar busca"
      @click="limpar"
    >
      <UiIcon name="close" :size="16" />
    </button>
  </div>
</template>
