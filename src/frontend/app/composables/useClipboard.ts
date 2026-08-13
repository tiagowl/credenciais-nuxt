export function useClipboard() {
  async function copiar(texto: string): Promise<boolean> {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(texto)
        return true
      } catch {
        return copiarFallback(texto)
      }
    }
    return copiarFallback(texto)
  }

  function copiarFallback(texto: string): boolean {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = texto
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      const ok = document.execCommand('copy')
      textarea.remove()
      return ok
    } catch {
      return false
    }
  }

  return { copiar }
}
