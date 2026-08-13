<script setup lang="ts">
import type { ResumoImportacao } from '../stores/chaves'

const open = defineModel<boolean>({ default: false })

const props = defineProps<{
  conjuntoId: string
  conjuntoNome?: string
}>()

const store = useChavesStore()
const toast = useToast()

const arquivo = ref<File | null>(null)
const arrastando = ref(false)
const enviando = ref(false)
const resumo = ref<ResumoImportacao | null>(null)
const erro = ref('')

const inputRef = ref<HTMLInputElement | null>(null)

function reset() {
  arquivo.value = null
  arrastando.value = false
  enviando.value = false
  resumo.value = null
  erro.value = ''
  if (inputRef.value) inputRef.value.value = ''
}

watch(open, (aberto) => {
  if (aberto) reset()
})

function selecionarArquivo(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) arquivo.value = file
}

function onDrop(event: DragEvent) {
  arrastando.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) arquivo.value = file
}

async function importar() {
  erro.value = ''

  if (!arquivo.value) {
    erro.value = 'Selecione um arquivo .env para importar.'
    return
  }

  enviando.value = true
  try {
    resumo.value = await store.importar(props.conjuntoId, arquivo.value)
    toast.success('Importação concluída')
  } catch (err) {
    erro.value = erroMsg(err)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UiModal
    v-model="open"
    :title="conjuntoNome ? `Importar .env · ${conjuntoNome}` : 'Importar .env'"
  >
    <div class="space-y-4">
      <div
        class="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors"
        :class="arrastando ? 'border-primary bg-primary-soft' : 'border-line bg-surface-muted/40'"
        @dragover.prevent="arrastando = true"
        @dragleave="arrastando = false"
        @drop.prevent="onDrop"
      >
        <span class="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-strong text-primary shadow-sm">
          <UiIcon name="upload" :size="22" />
        </span>

        <p class="text-sm font-medium text-ink">
          {{ arquivo ? arquivo.name : 'Selecione um arquivo .env' }}
        </p>
        <p class="text-xs text-ink-soft">
          Arraste o arquivo aqui ou
          <button
            type="button"
            class="font-medium text-primary underline-offset-2 hover:underline"
            @click="inputRef?.click()"
          >
            escolha um arquivo
          </button>
        </p>

        <input
          ref="inputRef"
          type="file"
          accept=".env,text/plain,text/*"
          class="hidden"
          @change="selecionarArquivo"
        />
      </div>

      <p class="flex items-start gap-1.5 text-xs text-ink-soft">
        <UiIcon name="info" :size="14" class="mt-0.5 shrink-0" />
        Apenas arquivos de texto (.env) são aceitos. Comentários (#) e linhas vazias são ignorados.
      </p>

      <p v-if="erro" class="flex items-center gap-1.5 text-sm text-danger">
        <UiIcon name="alert" :size="15" />
        {{ erro }}
      </p>

      <div
        v-if="resumo"
        class="rounded-lg border border-line bg-surface-muted/50 p-4"
        role="status"
      >
        <h4 class="mb-2 text-sm font-semibold text-ink">Resumo da importação</h4>
        <ul class="space-y-1 text-sm">
          <li class="flex items-center gap-2 text-success">
            <UiIcon name="check" :size="15" />
            {{ resumo.importadas }} chave{{ resumo.importadas === 1 ? '' : 's' }} importada{{ resumo.importadas === 1 ? '' : 's' }}
          </li>
          <li v-if="resumo.ignoradas > 0" class="flex items-center gap-2 text-warning">
            <UiIcon name="alert" :size="15" />
            {{ resumo.ignoradas }} ignorada{{ resumo.ignoradas === 1 ? '' : 's' }} (nome duplicado)
          </li>
          <li v-if="resumo.invalidas > 0" class="flex items-center gap-2 text-warning">
            <UiIcon name="alert" :size="15" />
            {{ resumo.invalidas }} linha{{ resumo.invalidas === 1 ? '' : 's' }} inválida{{ resumo.invalidas === 1 ? '' : 's' }}
          </li>
        </ul>
        <p v-if="resumo.ignoradas > 0" class="mt-2 text-xs text-ink-soft">
          As chaves duplicadas não foram sobrescritas.
        </p>
      </div>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <UiButton variant="secondary" :disabled="enviando" @click="open = false">
          {{ resumo ? 'Concluir' : 'Cancelar' }}
        </UiButton>
        <UiButton v-if="!resumo" :loading="enviando" :disabled="!arquivo" @click="importar">
          Importar
        </UiButton>
      </div>
    </div>
  </UiModal>
</template>
