<script setup lang="ts">
import type { Chave } from '../stores/chaves'

const open = defineModel<boolean>({ default: false })

const props = defineProps<{
  conjuntoId: string
  conjuntoNome?: string
  chave?: Chave | null
}>()

const emit = defineEmits<{
  salvo: [chave: Chave]
}>()

const store = useChavesStore()
const toast = useToast()
const { gerar } = useRandomValue()

const ehEdicao = computed(() => !!props.chave)
const titulo = computed(() => {
  const base = ehEdicao.value ? 'Editar chave' : 'Nova chave'
  return props.conjuntoNome ? `${base} · ${props.conjuntoNome}` : base
})

const nome = ref('')
const valor = ref('')
const errorNome = ref('')
const erroValor = ref('')
const enviando = ref(false)

const length = ref(32)
const charset = ref<'seguro' | 'alfanumerico' | 'letras' | 'numerico'>('seguro')
const mostrarOpcoes = ref(false)

function reset() {
  nome.value = props.chave?.nome ?? ''
  valor.value = props.chave?.valor ?? ''
  errorNome.value = ''
  erroValor.value = ''
  length.value = 32
  charset.value = 'seguro'
  mostrarOpcoes.value = false
}

watch(open, (aberto) => {
  if (aberto) reset()
})

function gerarAleatorio() {
  const opcoes = {
    seguro: { lower: true, upper: true, numbers: true, symbols: true },
    alfanumerico: { lower: true, upper: true, numbers: true, symbols: false },
    letras: { lower: true, upper: true, numbers: false, symbols: false },
    numerico: { lower: false, upper: false, numbers: true, symbols: false },
  }[charset.value]

  valor.value = gerar({ length: length.value, ...opcoes })
}

function validar(): boolean {
  errorNome.value = ''
  erroValor.value = ''
  let valido = true

  const nomeLimpo = nome.value.trim()
  if (!nomeLimpo) {
    errorNome.value = 'O nome da chave é obrigatório.'
    valido = false
  } else if (nomeLimpo.length > 100) {
    errorNome.value = 'O nome deve ter no máximo 100 caracteres.'
    valido = false
  }

  if (valor.value.length > 10000) {
    erroValor.value = 'O valor informado é muito longo.'
    valido = false
  }

  return valido
}

async function salvar() {
  if (!validar()) return

  enviando.value = true
  try {
    const payload = { nome: nome.value.trim(), valor: valor.value }

    let chave: Chave
    if (ehEdicao.value && props.chave) {
      chave = await store.editar(props.conjuntoId, props.chave.id, payload)
      toast.success('Chave atualizada')
    } else {
      chave = await store.criar(props.conjuntoId, payload)
      toast.success('Chave criada')
    }

    open.value = false
    emit('salvo', chave)
  } catch (err) {
    errorNome.value = erroMsg(err)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UiModal v-model="open" :title="titulo">
    <form class="space-y-4" @submit.prevent="salvar">
      <UiInput
        id="chave-nome"
        v-model="nome"
        label="Nome"
        placeholder="Ex.: STRIPE_SECRET_KEY"
        :error="errorNome"
        :autofocus="true"
      />

      <div>
        <UiInput
          id="chave-valor"
          v-model="valor"
          label="Valor"
          type="password"
          mask
          placeholder="Cole ou gere um valor"
          :error="erroValor"
          hint="Valor mascarado por padrão. Use o olho para revelar."
        />
      </div>

      <div class="flex items-center gap-2">
        <UiButton type="button" variant="secondary" size="sm" @click="gerarAleatorio">
          <UiIcon name="refresh" :size="16" />
          Gerar aleatório
        </UiButton>
        <UiButton
          type="button"
          variant="ghost"
          size="sm"
          :aria-expanded="mostrarOpcoes"
          :aria-label="mostrarOpcoes ? 'Ocultar opções de geração' : 'Mostrar opções de geração'"
          @click="mostrarOpcoes = !mostrarOpcoes"
        >
          Opções
        </UiButton>
      </div>

      <Transition
        enter-active-class="transition-all duration-150 ease-out"
        enter-from-class="opacity-0 max-h-0 overflow-hidden"
        enter-to-class="opacity-100 max-h-40 overflow-hidden"
        leave-active-class="transition-all duration-100 ease-in"
        leave-from-class="opacity-100 max-h-40 overflow-hidden"
        leave-to-class="opacity-0 max-h-0 overflow-hidden"
      >
        <div v-if="mostrarOpcoes" class="grid grid-cols-2 gap-3 rounded-lg border border-line bg-surface-muted/50 p-3">
          <label class="flex flex-col gap-1 text-sm">
            <span class="font-medium text-ink-soft">Tamanho (8–128)</span>
            <input
              v-model.number="length"
              type="number"
              min="8"
              max="128"
              class="h-9 rounded-lg border border-line bg-surface px-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <label class="flex flex-col gap-1 text-sm">
            <span class="font-medium text-ink-soft">Caracteres</span>
            <select
              v-model="charset"
              class="h-9 rounded-lg border border-line bg-surface px-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="seguro">Seguro (símbolos)</option>
              <option value="alfanumerico">Alfanumérico</option>
              <option value="letras">Letras</option>
              <option value="numerico">Numérico</option>
            </select>
          </label>
        </div>
      </Transition>

      <div class="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <UiButton variant="secondary" type="button" :disabled="enviando" @click="open = false">
          Cancelar
        </UiButton>
        <UiButton type="submit" :loading="enviando" :disabled="!nome.trim()">
          Salvar
        </UiButton>
      </div>
    </form>
  </UiModal>
</template>
