<script setup lang="ts">
import type { OpcoesGeracao } from '../composables/useRandomValue'

const auth = useAuthStore()
const toast = useToast()
const router = useRouter()

const email = ref(auth.user?.email ?? '')
const senhaAtual = ref('')
const novaSenha = ref('')
const error = ref('')
const enviando = ref(false)

const { gerar } = useRandomValue()
const opcoesNovaSenha: OpcoesGeracao = { length: 24 }

function gerarNovaSenha() {
  novaSenha.value = gerar(opcoesNovaSenha)
}

async function salvar() {
  error.value = ''

  if (!senhaAtual.value) {
    error.value = 'Confirme sua senha atual.'
    return
  }

  if (!email.value.trim() && !novaSenha.value) {
    error.value = 'Informe um novo e-mail ou uma nova senha.'
    return
  }

  enviando.value = true
  try {
    await auth.alterarCredenciais({
      email: email.value.trim() || undefined,
      senhaAtual: senhaAtual.value,
      novaSenha: novaSenha.value || undefined,
    })
    toast.success('Credenciais atualizadas')
    senhaAtual.value = ''
    novaSenha.value = ''
  } catch (err) {
    error.value = erroMsg(err)
  } finally {
    enviando.value = false
  }
}

async function sair() {
  await auth.logout()
  toast.success('Sessão encerrada')
  router.push('/login')
}
</script>

<template>
  <div class="mx-auto max-w-[600px] px-4 py-8 sm:px-6 lg:py-12">
    <header class="mb-6 flex items-center gap-3">
      <span class="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <UiIcon name="edit" :size="22" />
      </span>
      <div>
        <h1 class="text-xl font-semibold text-ink">Minha conta</h1>
        <p class="text-sm text-ink-soft">Atualize suas credenciais de login.</p>
      </div>
    </header>

    <form class="space-y-4 rounded-xl border border-line bg-surface-strong p-6 shadow-sm" @submit.prevent="salvar">
      <UiInput
        id="conta-email"
        v-model="email"
        label="E-mail"
        type="email"
        placeholder="voce@exemplo.com"
        hint="Deixe em branco para manter o e-mail atual."
      />

      <UiInput
        id="conta-senha-atual"
        v-model="senhaAtual"
        label="Senha atual"
        type="password"
        placeholder="Sua senha atual"
      />

      <div class="space-y-2">
        <UiInput
          id="conta-nova-senha"
          v-model="novaSenha"
          label="Nova senha"
          type="password"
          placeholder="Ou gere uma nova senha"
          hint="No mínimo 8 caracteres. Deixe em branco para manter a atual."
        />
        <UiButton variant="secondary" type="button" class="w-full" @click="gerarNovaSenha">
          <UiIcon name="refresh" :size="16" />
          Gerar senha aleatória
        </UiButton>
      </div>

      <p v-if="error" class="flex items-center gap-1.5 text-sm text-danger">
        <UiIcon name="alert" :size="14" />
        {{ error }}
      </p>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <UiButton
          variant="danger"
          type="button"
          :disabled="enviando"
          @click="sair"
        >
          <UiIcon name="close" :size="16" />
          Sair
        </UiButton>
        <UiButton
          type="submit"
          :loading="enviando"
          :disabled="!email.trim() && !novaSenha"
        >
          Salvar alterações
        </UiButton>
      </div>
    </form>
  </div>
</template>
