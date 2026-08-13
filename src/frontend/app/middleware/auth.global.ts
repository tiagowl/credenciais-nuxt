export default defineNuxtRouteMiddleware(async (to) => {
  const publicPages = ['/login']

  if (publicPages.includes(to.path)) {
    if (import.meta.client) {
      const auth = useAuthStore()
      if (!auth.user) await auth.carregar()
      if (auth.user) return navigateTo('/')
    }
    return
  }

  const auth = useAuthStore()
  if (!auth.user) {
    await auth.carregar()
  }

  if (!auth.user) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
