<script setup lang="ts">
import type { Chave } from '../stores/chaves'
import { mascararValor } from '../utils/mask'

const props = defineProps<{
  chave: Chave
}>()

const emit = defineEmits<{
  editar: [chave: Chave]
  excluir: [chave: Chave]
}>()

const toast = useToast()
const { copiar } = useClipboard()

const revelada = ref(false)
const copiada = ref(false)
let copiarTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.chave.id,
  () => {
    revelada.value = false
    copiada.value = false
    if (copiarTimer) clearTimeout(copiarTimer)
  },
)

function valorExibido(): string {
  if (revelada.value) return props.chave.valor === '' ? '(sem valor)' : props.chave.valor
  return mascararValor(props.chave.valor)
}

async function copiarValor() {
  const ok = await copiar(props.chave.valor)

  if (!ok) {
    toast.error('Não foi possível copiar. Seu navegador bloqueou o acesso à área de transferência.')
    return
  }

  copiada.value = true
  toast.success('Copiado!')
  if (copiarTimer) clearTimeout(copiarTimer)
  copiarTimer = setTimeout(() => {
    copiada.value = false
  }, 2000)
}

function alternarRevelar() {
  revelada.value = !revelada.value
}
</script>

<template>
  <tr class="group border-t border-line transition-colors hover:bg-surface-muted/60">
    <td class="px-4 py-3 sm:px-6">
      <span class="font-mono text-sm font-medium text-ink">{{ chave.nome }}</span>
    </td>

    <td class="px-4 py-3 sm:px-6">
      <span
        class="inline-block max-w-[260px] truncate font-mono text-sm"
        :class="revelada ? 'text-ink' : 'text-ink-soft'"
      >
        {{ valorExibido() }}
      </span>
    </td>

    <td class="px-4 py-3 text-right sm:px-6">
      <div class="flex items-center justify-end gap-1">
        <UiButton
          variant="ghost"
          icon
          :aria-label="`Copiar valor de ${chave.nome}`"
          :title="copiada ? 'Copiado!' : 'Copiar valor'"
          @click="copiarValor"
        >
          <UiIcon :name="copiada ? 'check' : 'copy'" :size="18" :class="copiada ? 'text-success' : ''" />
        </UiButton>

        <UiButton
          variant="ghost"
          icon
          :aria-label="revelada ? `Ocultar valor de ${chave.nome}` : `Revelar valor de ${chave.nome}`"
          :title="revelada ? 'Ocultar valor' : 'Revelar valor'"
          @click="alternarRevelar"
        >
          <UiIcon :name="revelada ? 'eye-off' : 'eye'" :size="18" :class="revelada ? 'text-primary' : ''" />
        </UiButton>

        <UiButton
          variant="ghost"
          icon
          :aria-label="`Editar chave ${chave.nome}`"
          title="Editar"
          @click="emit('editar', chave)"
        >
          <UiIcon name="edit" :size="18" />
        </UiButton>

        <UiButton
          variant="ghost"
          icon
          :aria-label="`Excluir chave ${chave.nome}`"
          title="Excluir"
          class="hover:!text-danger"
          @click="emit('excluir', chave)"
        >
          <UiIcon name="trash" :size="18" />
        </UiButton>
      </div>
    </td>
  </tr>
</template>
