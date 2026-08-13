<script setup lang="ts">
const auth = useAuthStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()

const email = ref('')
const senha = ref('')
const error = ref('')

const enviando = computed(() => auth.loading)

async function entrar() {
  error.value = ''

  const emailLimpo = email.value.trim()
  const senhaValor = senha.value

  if (!emailLimpo || !senhaValor) {
    error.value = 'Informe seu e-mail e sua senha.'
    return
  }

  try {
    await auth.login(emailLimpo, senhaValor)
    toast.success('Bem-vindo(a)!')
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'
    router.push(redirect)
  } catch (err) {
    error.value = erroMsg(err)
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-8">
    <div class="w-full max-w-sm">
      <div class="mb-6 flex flex-col items-center gap-3 text-center">
        <span class="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
          <UiIcon name="lock" :size="24" />
        </span>
        <div>
          <h1 class="text-xl font-semibold text-ink">Credenciais</h1>
          <p class="text-sm text-ink-soft">Entre para acessar seus conjuntos de chaves.</p>
        </div>
      </div>

      <form class="space-y-4 rounded-xl border border-line bg-surface-strong p-6 shadow-sm" @submit.prevent="entrar">
        <UiInput
          id="login-email"
          v-model="email"
          label="E-mail"
          type="email"
          placeholder="voce@exemplo.com"
          :autofocus="true"
        />

        <UiInput
          id="login-senha"
          v-model="senha"
          label="Senha"
          type="password"
          placeholder="Sua senha"
        />

        <p v-if="error" class="flex items-center gap-1.5 text-sm text-danger">
          <UiIcon name="alert" :size="14" />
          {{ error }}
        </p>

        <UiButton type="submit" class="w-full" :loading="enviando">
          Entrar
        </UiButton>
      </form>
    </div>
  </div>
</template>
