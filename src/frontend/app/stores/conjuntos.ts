import { defineStore } from 'pinia'

export interface Conjunto {
  id: string
  nome: string
  contagemChaves: number
  createdAt: string
  updatedAt: string
}

interface State {
  items: Conjunto[]
  loading: boolean
  error: string | null
  creating: boolean
  editing: boolean
}

export const useConjuntosStore = defineStore('conjuntos', {
  state: (): State => ({
    items: [],
    loading: false,
    error: null,
    creating: false,
    editing: false,
  }),

  getters: {
    count: (state) => state.items.length,
  },

  actions: {
    async listar(q?: string) {
      this.loading = true
      this.error = null
      try {
        this.items = await useApi<Conjunto[]>('/api/conjuntos', {
          query: q ? { q } : {},
        })
      } catch (error) {
        this.error = erroMsg(error)
      } finally {
        this.loading = false
      }
    },

    async obter(id: string) {
      const existente = this.items.find((c) => c.id === id)
      if (existente) return existente

      const conjunto = await useApi<Conjunto>(`/api/conjuntos/${id}`)
      return conjunto
    },

    async criar(nome: string) {
      this.creating = true
      try {
        const conjunto = await useApi<Conjunto>('/api/conjuntos', {
          method: 'post',
          body: { nome },
        })
        this.items.push(conjunto)
        this.items.sort((a, b) => a.nome.localeCompare(b.nome))
        return conjunto
      } finally {
        this.creating = false
      }
    },

    async editar(id: string, nome: string) {
      this.editing = true
      try {
        const conjunto = await useApi<Conjunto>(`/api/conjuntos/${id}`, {
          method: 'patch',
          body: { nome },
        })
        const index = this.items.findIndex((c) => c.id === id)
        if (index !== -1) this.items[index] = conjunto
        return conjunto
      } finally {
        this.editing = false
      }
    },

    async excluir(id: string) {
      await useApi(`/api/conjuntos/${id}`, { method: 'delete' })
      this.items = this.items.filter((c) => c.id !== id)
    },

    atualizarContagem(id: string, total: number) {
      const conjunto = this.items.find((c) => c.id === id)
      if (conjunto) conjunto.contagemChaves = total
    },
  },
})
