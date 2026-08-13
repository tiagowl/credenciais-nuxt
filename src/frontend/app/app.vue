<script setup lang="ts">
const toast = useToast()
const auth = useAuthStore()
const router = useRouter()

useHead({
  script: [
    {
      key: 'theme-init',
      innerHTML: "(function(){try{var t=localStorage.getItem('credenciais-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()",
    },
  ],
})

async function sair() {
  await auth.logout()
  toast.success('Sessão encerrada')
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen">
    <UiToast />

    <header v-if="auth.user" class="sticky top-0 z-40 border-b border-line bg-surface-strong/90 backdrop-blur">
      <div class="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-ink">
          <UiIcon name="lock" :size="18" class="text-primary" />
          Credenciais
        </NuxtLink>

        <div class="flex items-center gap-2">
          <ThemeToggle />
          <span class="hidden max-w-[220px] truncate text-sm text-ink-soft sm:inline">{{ auth.email }}</span>
          <NuxtLink to="/conta">
            <UiButton variant="ghost" size="sm">
              <UiIcon name="edit" :size="16" />
              Conta
            </UiButton>
          </NuxtLink>
          <UiButton variant="ghost" size="sm" @click="sair">
            Sair
          </UiButton>
        </div>
      </div>
    </header>

    <main>
      <NuxtPage />
    </main>
  </div>
</template>
