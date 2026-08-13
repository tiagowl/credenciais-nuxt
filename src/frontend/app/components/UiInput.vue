<script setup lang="ts">
const model = defineModel<string>({ default: '' })

const props = withDefaults(defineProps<{
  id?: string
  label?: string
  type?: 'text' | 'password' | 'email' | 'number'
  placeholder?: string
  hint?: string
  error?: string
  mask?: boolean
  autofocus?: boolean
  disabled?: boolean
  min?: number
  max?: number
}>(), {
  type: 'text',
  mask: false,
  autofocus: false,
  disabled: false,
})

const inputId = computed(() => props.id ?? `input-${Math.random().toString(36).slice(2)}`)
const reveal = ref(false)

const inputType = computed(() => {
  if (!props.mask) return props.type
  return reveal.value ? 'text' : 'password'
})

const describedBy = computed(() => {
  if (props.error) return `${inputId.value}-error`
  if (props.hint) return `${inputId.value}-hint`
  return undefined
})
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="inputId" class="text-sm font-medium text-ink">
      {{ label }} <span v-if="!mask" class="text-danger">*</span>
    </label>

    <div class="relative">
      <input
        :id="inputId"
        v-model="model"
        :type="inputType"
        :placeholder="placeholder"
        :disabled="disabled"
        :autofocus="autofocus"
        :min="min"
        :max="max"
        :aria-invalid="!!error || undefined"
        :aria-describedby="describedBy"
        class="h-11 w-full rounded-lg border bg-surface px-3 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-soft/50 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-surface-muted"
        :class="error ? 'border-danger focus:border-danger focus:ring-danger/30' : 'border-line focus:border-primary focus:ring-primary/30'"
      />

      <button
        v-if="mask"
        type="button"
        class="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-soft transition-colors hover:text-ink"
        :aria-label="reveal ? 'Ocultar valor' : 'Revelar valor'"
        @click="reveal = !reveal"
      >
        <UiIcon :name="reveal ? 'eye-off' : 'eye'" :size="18" />
      </button>
    </div>

    <p v-if="error" :id="`${inputId}-error`" class="flex items-center gap-1.5 text-xs text-danger">
      <UiIcon name="alert" :size="14" />
      {{ error }}
    </p>
    <p v-else-if="hint" :id="`${inputId}-hint`" class="text-xs text-ink-soft">
      {{ hint }}
    </p>
  </div>
</template>
