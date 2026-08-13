<script setup lang="ts">
const open = defineModel<boolean>({ default: false })

const props = withDefaults(defineProps<{
  title?: string
  message?: string
  confirmLabel?: string
  danger?: boolean
  loading?: boolean
}>(), {
  title: 'Tem certeza?',
  confirmLabel: 'Excluir',
  danger: true,
  loading: false,
})

const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <UiModal v-model="open" :title="title" size="sm">
    <div class="flex items-start gap-3">
      <span
        class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        :class="danger ? 'bg-danger-soft text-danger' : 'bg-primary-soft text-primary'"
      >
        <UiIcon name="alert" :size="20" />
      </span>
      <p class="pt-2 text-sm text-ink-soft">{{ message }}</p>
    </div>

    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <UiButton variant="secondary" @click="open = false">
        Cancelar
      </UiButton>
      <UiButton :variant="danger ? 'danger' : 'primary'" :loading="loading" @click="emit('confirm')">
        {{ confirmLabel }}
      </UiButton>
    </div>
  </UiModal>
</template>
