<script setup lang="ts">
import type { Conjunto } from '../stores/conjuntos'

const store = useConjuntosStore()
const toast = useToast()

const criarModalAberto = ref(false)
const editandoConjunto = ref<Conjunto | null>(null)
const conjuntoParaExcluir = ref<Conjunto | null>(null)
const excluindo = ref(false)

const confirmarExclusaoAberto = computed({
  get: () => conjuntoParaExcluir.value !== null,
  set: (aberto: boolean) => {
    if (!aberto) conjuntoParaExcluir.value = null
  },
})

const mensagemExcluirConjunto = computed(() => {
  const alvo = conjuntoParaExcluir.value
  return alvo
    ? `Isso removerá o conjunto "${alvo.nome}" e suas ${alvo.contagemChaves} chaves. Essa ação não pode ser desfeita.`
    : ''
})

function abrirNovoConjunto() {
  editandoConjunto.value = null
  criarModalAberto.value = true
}

function abrirRenomear(conjunto: Conjunto) {
  editandoConjunto.value = conjunto
  criarModalAberto.value = true
}

async function confirmarExclusao() {
  const conjunto = conjuntoParaExcluir.value
  if (!conjunto) return

  excluindo.value = true
  try {
    await store.excluir(conjunto.id)
    toast.success('Conjunto excluído')
    conjuntoParaExcluir.value = null
  } catch (err) {
    toast.error(erroMsg(err))
  } finally {
    excluindo.value = false
  }
}

function carregar() {
  store.listar().catch(() => {})
}

onMounted(carregar)

onMounted(() => {
  const handler = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    const digitando =
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

    if (event.key.toLowerCase() === 'n' && !digitando && !criarModalAberto.value) {
      event.preventDefault()
      abrirNovoConjunto()
    }
  }

  window.addEventListener('keydown', handler)
  onBeforeUnmount(() => window.removeEventListener('keydown', handler))
})
</script>

<template>
  <div class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
    <header class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
          <UiIcon name="lock" :size="24" />
        </span>
        <div>
          <h1 class="text-2xl font-semibold text-ink">Credenciais</h1>
          <p class="text-sm text-ink-soft">
            Seus conjuntos de chaves ({{ store.count }})
          </p>
        </div>
      </div>

      <UiButton data-testid="btn-novo-conjunto" @click="abrirNovoConjunto">
        <UiIcon name="plus" :size="18" />
        Novo conjunto
      </UiButton>
    </header>

    <UiSkeleton v-if="store.loading && store.items.length === 0" :lines="3" />

    <UiEmptyState
      v-else-if="store.error"
      icon="alert"
      title="Não foi possível carregar"
      :description="store.error"
      icon-class="text-danger"
    >
      <UiButton variant="secondary" @click="carregar">
        Tentar novamente
      </UiButton>
    </UiEmptyState>

    <UiEmptyState
      v-else-if="store.items.length === 0"
      icon="key"
      title="Nenhum conjunto ainda"
      description="Crie seu primeiro conjunto para começar a organizar as credenciais."
      icon-class="text-primary"
    >
      <UiButton data-testid="btn-primeiro-conjunto" @click="abrirNovoConjunto">
        <UiIcon name="plus" :size="18" />
        Criar primeiro conjunto
      </UiButton>
    </UiEmptyState>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <ConjuntoCard
        v-for="conjunto in store.items"
        :key="conjunto.id"
        :conjunto="conjunto"
        @renomear="abrirRenomear"
        @excluir="conjuntoParaExcluir = $event"
      />
    </div>

    <ConjuntoFormModal
      v-model="criarModalAberto"
      :conjunto="editandoConjunto"
      @salvo="editandoConjunto = null"
    />

    <UiConfirmDialog
      v-model="confirmarExclusaoAberto"
      title="Excluir conjunto?"
      :message="mensagemExcluirConjunto"
      confirm-label="Excluir"
      :loading="excluindo"
      @confirm="confirmarExclusao"
    />
  </div>
</template>
