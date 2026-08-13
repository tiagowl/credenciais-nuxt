import type { FetchOptions } from 'ofetch'

interface ApiErrorBody {
  success: false
  error: { code: string; message: string }
}

interface ApiSuccessBody<T> {
  success: true
  data: T
}

type ApiBody<T> = ApiSuccessBody<T> | ApiErrorBody

export interface ApiRequestError extends Error {
  code?: string
}

function paraErro(body: ApiErrorBody): ApiRequestError {
  const err: ApiRequestError = new Error(body.error?.message || 'Ocorreu um erro inesperado.')
  err.code = body.error?.code
  return err
}

export async function useApi<T>(url: string, options?: FetchOptions & { method?: 'get' | 'post' | 'patch' | 'delete' }): Promise<T> {
  try {
    const body = await $fetch<ApiBody<T>>(url, options)

    if (!body || body.success === false) {
      throw paraErro((body as ApiErrorBody) ?? { success: false, error: { code: 'UNKNOWN', message: 'Ocorreu um erro inesperado.' } })
    }

    return body.data
  } catch (error) {
    const fetchError = error as { data?: ApiErrorBody }
    if (fetchError.data?.success === false) {
      throw paraErro(fetchError.data)
    }
    throw error
  }
}
