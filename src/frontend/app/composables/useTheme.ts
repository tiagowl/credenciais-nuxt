const THEME_KEY = 'credenciais-theme'

const isDark = ref(false)

function aplicar() {
  if (!import.meta.client) return
  document.documentElement.classList.toggle('dark', isDark.value)
}

function obterSalvo(): string | null {
  try {
    return localStorage.getItem(THEME_KEY)
  } catch {
    return null
  }
}

export function useTheme() {
  if (import.meta.client) {
    const salvo = obterSalvo()
    const sistema = window.matchMedia('(prefers-color-scheme: dark)').matches
    isDark.value = salvo ? salvo === 'dark' : sistema
    aplicar()
  }

  function alternar() {
    isDark.value = !isDark.value
    if (import.meta.client) {
      try {
        localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light')
      } catch {
        // sem armazenamento persistente disponível
      }
    }
    aplicar()
  }

  return { isDark, alternar }
}
