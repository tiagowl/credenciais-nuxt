import { defineStore } from 'pinia'

export interface Chave {
  id: string
  conjuntoId: string
  nome: string
  valor: string
  createdAt: string
  updatedAt: string
}

export interface ResumoImportacao {
  importadas: number
  ignoradas: number
  invalidas: number
}

interface State {
  items: Chave[]
  total: number
  loading: boolean
  error: string | null
  searchTerm: string
}

export const useChavesStore = defineStore('chaves', {
  state: (): State => ({
    items: [],
    total: 0,
    loading: false,
    error: null,
    searchTerm: '',
  }),

  getters: {
    chavesFiltradas: (state) => {
      const termo = state.searchTerm.trim().toLowerCase()
      if (!termo) return state.items
      return state.items.filter((chave) => chave.nome.toLowerCase().includes(termo))
    },
  },

  actions: {
    async listar(conjuntoId: string, q?: string) {
      this.loading = true
      this.error = null
      try {
        const resultado = await useApi<{ items: Chave[]; total: number }>(
          `/api/conjuntos/${conjuntoId}/chaves`,
          { query: q ? { q } : {} },
        )
        this.items = resultado.items
        this.total = resultado.total
        useConjuntosStore().atualizarContagem(conjuntoId, resultado.total)
      } catch (error) {
        this.error = erroMsg(error)
      } finally {
        this.loading = false
      }
    },

    async criar(conjuntoId: string, payload: { nome: string; valor?: string }) {
      const chave = await useApi<Chave>(`/api/conjuntos/${conjuntoId}/chaves`, {
        method: 'post',
        body: payload,
      })
      await this.listar(conjuntoId)
      return chave
    },

    async editar(conjuntoId: string, chaveId: string, payload: { nome: string; valor?: string }) {
      const chave = await useApi<Chave>(`/api/conjuntos/${conjuntoId}/chaves/${chaveId}`, {
        method: 'patch',
        body: payload,
      })
      await this.listar(conjuntoId)
      return chave
    },

    async excluir(conjuntoId: string, chaveId: string) {
      await useApi(`/api/conjuntos/${conjuntoId}/chaves/${chaveId}`, { method: 'delete' })
      await this.listar(conjuntoId)
    },

    async importar(conjuntoId: string, arquivo: File): Promise<ResumoImportacao> {
      const form = new FormData()
      form.append('file', arquivo)
      const resumo = await useApi<ResumoImportacao>(`/api/conjuntos/${conjuntoId}/importar`, {
        method: 'post',
        body: form,
      })
      await this.listar(conjuntoId)
      return resumo
    },

    async exportar(conjuntoId: string, nomeConjunto: string): Promise<string> {
      const texto = await $fetch<string>(`/api/conjuntos/${conjuntoId}/exportar`, {
        responseType: 'text',
      })

      const nomeArquivo = `${sanitizarNomeArquivo(nomeConjunto)}.env`
      const blob = new Blob([texto], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = nomeArquivo
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)

      return nomeArquivo
    },

    async buscaGlobal(q: string) {
      const items = await useApi<{ id: string; conjuntoId: string; conjuntoNome: string; nome: string; valor: string }[]>(
        '/api/chaves',
        { query: { q } },
      )
      return items
    },

    reset() {
      this.items = []
      this.total = 0
      this.loading = false
      this.error = null
      this.searchTerm = ''
    },
  },
})
