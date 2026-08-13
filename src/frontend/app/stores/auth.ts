import { defineStore } from 'pinia'

export interface Usuario {
  id: string
  email: string
  createdAt: string
  updatedAt: string
}

interface State {
  user: Usuario | null
  checking: boolean
  loading: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): State => ({
    user: null,
    checking: false,
    loading: false,
  }),

  getters: {
    autenticado: (state) => state.user !== null,
    email: (state) => state.user?.email ?? '',
  },

  actions: {
    async carregar(): Promise<Usuario | null> {
      if (this.user) return this.user

      this.checking = true
      try {
        const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
        this.user = await useApi<Usuario>('/api/auth/me', { headers })
      } catch (error) {
        const code = (error as { code?: string })?.code
        if (code !== 'UNAUTHENTICATED') {
          console.error('[auth] erro ao carregar sessão:', error)
        }
        this.user = null
      } finally {
        this.checking = false
      }

      return this.user
    },

    async login(email: string, senha: string) {
      this.loading = true
      try {
        this.user = await useApi<Usuario>('/api/auth/login', {
          method: 'post',
          body: { email, senha },
        })
        return this.user
      } finally {
        this.loading = false
      }
    },

    async logout() {
      try {
        await useApi('/api/auth/logout', { method: 'post' })
      } finally {
        this.user = null
      }
    },

    async alterarCredenciais(payload: { email?: string; senhaAtual: string; novaSenha?: string }) {
      const usuario = await useApi<Usuario>('/api/auth/credenciais', {
        method: 'patch',
        body: payload,
      })
      this.user = usuario
      return usuario
    },
  },
})
