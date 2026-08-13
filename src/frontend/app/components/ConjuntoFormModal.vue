<script setup lang="ts">
import type { Conjunto } from '../stores/conjuntos'

const open = defineModel<boolean>({ default: false })

const props = defineProps<{
  conjunto?: Conjunto | null
}>()

const emit = defineEmits<{
  salvo: [conjunto: Conjunto]
}>()

const store = useConjuntosStore()
const toast = useToast()

const ehEdicao = computed(() => !!props.conjunto)
const titulo = computed(() => (ehEdicao.value ? 'Editar conjunto' : 'Novo conjunto'))

const nome = ref('')
const error = ref('')
const enviando = ref(false)

function reset() {
  nome.value = props.conjunto?.nome ?? ''
  error.value = ''
}

watch(open, (aberto) => {
  if (aberto) reset()
})

async function salvar() {
  error.value = ''
  const valor = nome.value.trim()

  if (!valor) {
    error.value = 'O nome do conjunto é obrigatório.'
    return
  }

  if (valor.length > 100) {
    error.value = 'O nome deve ter no máximo 100 caracteres.'
    return
  }

  enviando.value = true
  try {
    let conjunto: Conjunto
    if (ehEdicao.value && props.conjunto) {
      conjunto = await store.editar(props.conjunto.id, valor)
      toast.success('Conjunto atualizado')
    } else {
      conjunto = await store.criar(valor)
      toast.success('Conjunto criado')
    }
    open.value = false
    emit('salvo', conjunto)
  } catch (err) {
    error.value = erroMsg(err)
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <UiModal v-model="open" :title="titulo" size="sm">
    <form class="space-y-4" @submit.prevent="salvar">
      <UiInput
        id="conjunto-nome"
        v-model="nome"
        label="Nome"
        placeholder="Ex.: API Stripe"
        :error="error"
        :autofocus="true"
      />

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
