<script setup lang="ts">
import type { Chave } from '../../stores/chaves'
import type { Conjunto } from '../../stores/conjuntos'

const route = useRoute()
const router = useRouter()

const conjuntosStore = useConjuntosStore()
const chavesStore = useChavesStore()
const toast = useToast()

const id = computed(() => String(route.params.id))
const conjunto = ref<Conjunto | null>(null)
const carregandoConjunto = ref(true)

const searchRef = ref<{ focus: () => void } | null>(null)
const termoBusca = ref('')

const modalChaveAberto = ref(false)
const editandoChave = ref<Chave | null>(null)
const modalImportarAberto = ref(false)
const chaveParaExcluir = ref<Chave | null>(null)
const excluindoChave = ref(false)

const conjuntoParaRenomear = ref<Conjunto | null>(null)
const conjuntoParaExcluir = ref<Conjunto | null>(null)
const excluindoConjunto = ref(false)

const menuConjuntoAberto = ref(false)

const confirmarExclusaoChaveAberto = computed({
  get: () => chaveParaExcluir.value !== null,
  set: (aberto: boolean) => {
    if (!aberto) chaveParaExcluir.value = null
  },
})

const confirmarExclusaoConjuntoAberto = computed({
  get: () => conjuntoParaExcluir.value !== null,
  set: (aberto: boolean) => {
    if (!aberto) conjuntoParaExcluir.value = null
  },
})

const modalRenomearAberto = computed({
  get: () => conjuntoParaRenomear.value !== null,
  set: (aberto: boolean) => {
    if (!aberto) conjuntoParaRenomear.value = null
  },
})

const descricaoVazio = computed(() => {
  const termo = termoBusca.value
  return termo
    ? `Nenhuma chave corresponde a "${termo}".`
    : 'Adicione a primeira chave a este conjunto.'
})

const mensagemExcluirChave = computed(() => {
  const chave = chaveParaExcluir.value
  return chave ? `Excluir a chave "${chave.nome}"? Essa ação não pode ser desfeita.` : ''
})

const mensagemExcluirConjunto = computed(() => {
  const alvo = conjuntoParaExcluir.value
  return alvo ? `Isso removerá o conjunto "${alvo.nome}" e suas ${alvo.contagemChaves} chaves.` : ''
})

function abrirMenuConjunto() {
  menuConjuntoAberto.value = !menuConjuntoAberto.value
}

function renomearConjunto() {
  menuConjuntoAberto.value = false
  conjuntoParaRenomear.value = conjunto.value
}

function excluirConjuntoDoMenu() {
  menuConjuntoAberto.value = false
  conjuntoParaExcluir.value = conjunto.value
}

async function carregar() {
  carregandoConjunto.value = true
  try {
    conjunto.value = await conjuntosStore.obter(id.value)
    await chavesStore.listar(id.value)
  } catch (err) {
    toast.error(erroMsg(err))
  } finally {
    carregandoConjunto.value = false
  }
}

onMounted(carregar)

async function onBusca(termo: string) {
  termoBusca.value = termo
  await chavesStore.listar(id.value, termo || undefined)
}

function abrirNovaChave() {
  editandoChave.value = null
  modalChaveAberto.value = true
}

function abrirEditarChave(chave: Chave) {
  editandoChave.value = chave
  modalChaveAberto.value = true
}

async function confirmarExclusaoChave() {
  const chave = chaveParaExcluir.value
  if (!chave) return

  excluindoChave.value = true
  try {
    await chavesStore.excluir(id.value, chave.id)
    toast.success('Chave excluída')
    chaveParaExcluir.value = null
  } catch (err) {
    toast.error(erroMsg(err))
  } finally {
    excluindoChave.value = false
  }
}

async function exportarEnv() {
  if (!conjunto.value) return

  if (chavesStore.total === 0) {
    toast.info('O conjunto não possui chaves')
    return
  }

  try {
    const nomeArquivo = await chavesStore.exportar(id.value, conjunto.value.nome)
    toast.success(`Arquivo "${nomeArquivo}" baixado (${chavesStore.total} chaves)`)
  } catch (err) {
    toast.error(erroMsg(err))
  }
}

async function confirmarExclusaoConjunto() {
  const conjuntoAlvo = conjuntoParaExcluir.value
  if (!conjuntoAlvo) return

  excluindoConjunto.value = true
  try {
    await conjuntosStore.excluir(conjuntoAlvo.id)
    toast.success('Conjunto excluído')
    router.push('/')
  } catch (err) {
    toast.error(erroMsg(err))
  } finally {
    excluindoConjunto.value = false
  }
}

onMounted(() => {
  const handler = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    const digitando =
      target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

    if (event.key === '/' && !digitando) {
      event.preventDefault()
      searchRef.value?.focus()
    }

    if (event.key.toLowerCase() === 'n' && !digitando && !modalChaveAberto.value) {
      event.preventDefault()
      abrirNovaChave()
    }
  }

  window.addEventListener('keydown', handler)
  onBeforeUnmount(() => window.removeEventListener('keydown', handler))
})
</script>

<template>
  <div class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
    <button
      type="button"
      class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
      @click="router.push('/')"
    >
      <UiIcon name="arrow-left" :size="16" />
      Conjuntos
    </button>

    <div v-if="carregandoConjunto" class="space-y-3">
      <div class="h-8 w-64 animate-pulse rounded-lg bg-surface-muted" />
      <div class="h-4 w-40 animate-pulse rounded-lg bg-surface-muted" />
    </div>

    <template v-else-if="conjunto">
      <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <span class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <UiIcon name="key" :size="22" />
          </span>
          <div>
            <h1 class="text-xl font-semibold text-ink">{{ conjunto.nome }}</h1>
            <p class="text-sm text-ink-soft">{{ formatarContagem(chavesStore.total) }}</p>
          </div>

          <div class="relative">
            <UiButton variant="ghost" icon :aria-label="`Menu de ações do conjunto ${conjunto.nome}`" @click="abrirMenuConjunto">
              <UiIcon name="dots" :size="18" />
            </UiButton>

            <div v-if="menuConjuntoAberto" class="fixed inset-0 z-20" @click="menuConjuntoAberto = false" />

            <Transition
              enter-active-class="transition-all duration-150 ease-out"
              enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100"
              leave-active-class="transition-all duration-100 ease-in"
              leave-from-class="opacity-100 scale-100"
              leave-to-class="opacity-0 scale-95"
            >
              <div
                v-if="menuConjuntoAberto"
                class="absolute right-0 top-12 z-30 w-44 overflow-hidden rounded-lg border border-line bg-white py-1 shadow-lg dark:bg-[var(--surface-strong)]"
                role="menu"
              >
                <button
                  type="button"
                  class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-surface-muted"
                  role="menuitem"
                  @click="renomearConjunto"
                >
                  <UiIcon name="edit" :size="16" class="text-ink-soft" />
                  Renomear
                </button>
                <button
                  type="button"
                  class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-danger transition-colors hover:bg-danger-soft"
                  role="menuitem"
                  @click="excluirConjuntoDoMenu"
                >
                  <UiIcon name="trash" :size="16" />
                  Excluir
                </button>
              </div>
            </Transition>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <UiButton variant="secondary" data-testid="btn-importar" @click="modalImportarAberto = true">
            <UiIcon name="upload" :size="16" />
            Importar
          </UiButton>
          <UiButton variant="secondary" data-testid="btn-exportar" @click="exportarEnv">
            <UiIcon name="download" :size="16" />
            Exportar
          </UiButton>
          <UiButton data-testid="btn-nova-chave" @click="abrirNovaChave">
            <UiIcon name="plus" :size="16" />
            Nova chave
          </UiButton>
        </div>
      </header>

      <div class="mb-4">
        <SearchInput
          ref="searchRef"
          v-model="termoBusca"
          data-testid="busca-chaves"
          @submit="onBusca"
        />
      </div>

      <div class="overflow-hidden rounded-xl border border-line bg-surface-strong shadow-sm">
        <UiSkeleton v-if="chavesStore.loading" :lines="4" class="p-4" />

        <UiEmptyState
          v-else-if="chavesStore.error"
          icon="alert"
          title="Não foi possível carregar as chaves"
          :description="chavesStore.error"
          icon-class="text-danger"
        >
          <UiButton variant="secondary" @click="carregar">
            Tentar novamente
          </UiButton>
        </UiEmptyState>

        <UiEmptyState
          v-else-if="chavesStore.items.length === 0"
          :icon="termoBusca ? 'search' : 'key'"
          :title="termoBusca ? 'Nenhuma chave encontrada' : 'Nenhuma chave ainda'"
          :description="descricaoVazio"
          icon-class="text-primary"
        >
          <UiButton v-if="!termoBusca" @click="abrirNovaChave">
            <UiIcon name="plus" :size="16" />
            Nova chave
          </UiButton>
          <UiButton v-else variant="secondary" @click="onBusca('')">
            Limpar busca
          </UiButton>
        </UiEmptyState>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[640px] text-left">
            <thead>
              <tr class="bg-surface-muted/60 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                <th scope="col" class="px-4 py-3 sm:px-6">Nome</th>
                <th scope="col" class="px-4 py-3 sm:px-6">Valor</th>
                <th scope="col" class="px-4 py-3 text-right sm:px-6">
                  <span class="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <KeyRow
                v-for="chave in chavesStore.items"
                :key="chave.id"
                :chave="chave"
                @editar="abrirEditarChave"
                @excluir="chaveParaExcluir = $event"
              />
            </tbody>
          </table>
        </div>
      </div>

      <footer v-if="chavesStore.items.length > 0 && !chavesStore.loading" class="mt-3 text-xs text-ink-soft">
        {{ formatarContagem(chavesStore.total) }} no total
        <span v-if="termoBusca"> · filtrado por "{{ termoBusca }}"</span>
      </footer>
    </template>

    <ChaveFormModal
      v-model="modalChaveAberto"
      :conjunto-id="id"
      :conjunto-nome="conjunto?.nome"
      :chave="editandoChave"
      @salvo="editandoChave = null"
    />

    <EnvImportModal
      v-model="modalImportarAberto"
      :conjunto-id="id"
      :conjunto-nome="conjunto?.nome"
    />

    <UiConfirmDialog
      v-model="confirmarExclusaoChaveAberto"
      title="Excluir chave?"
      :message="mensagemExcluirChave"
      confirm-label="Excluir"
      :loading="excluindoChave"
      @confirm="confirmarExclusaoChave"
    />

    <UiConfirmDialog
      v-model="confirmarExclusaoConjuntoAberto"
      title="Excluir conjunto?"
      :message="mensagemExcluirConjunto"
      confirm-label="Excluir"
      :loading="excluindoConjunto"
      @confirm="confirmarExclusaoConjunto"
    />

    <ConjuntoFormModal
      v-model="modalRenomearAberto"
      :conjunto="conjuntoParaRenomear"
      @salvo="conjuntoParaRenomear = null"
    />
  </div>
</template>
