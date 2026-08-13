import { reactive } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

const toasts = reactive<Toast[]>([])
let proximoId = 0

export function useToast() {
  function show(type: ToastType, message: string, duration = 3000) {
    const id = ++proximoId
    toasts.push({ id, type, message })
    setTimeout(() => dismiss(id), duration)
  }

  function dismiss(id: number) {
    const index = toasts.findIndex((t) => t.id === id)
    if (index !== -1) toasts.splice(index, 1)
  }

  return {
    toasts,
    success: (message: string) => show('success', message),
    error: (message: string) => show('error', message, 4000),
    info: (message: string) => show('info', message),
    dismiss,
  }
}
