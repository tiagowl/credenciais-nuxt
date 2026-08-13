import type { H3Event } from 'h3'
import { setResponseStatus } from 'h3'

export function ok<T>(event: H3Event, data: T, statusCode = 200) {
  setResponseStatus(event, statusCode)
  return { success: true, data }
}

export function fail(event: H3Event, statusCode: number, code: string, message: string) {
  setResponseStatus(event, statusCode)
  return { success: false, error: { code, message } }
}
