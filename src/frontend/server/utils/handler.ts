import type { H3Event } from 'h3'
import { getQuery, getRouterParams, readBody } from 'h3'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { AppError } from './errors'
import { fail, ok } from './response'

type Modo = 'body' | 'query' | 'params'

interface Options<TSchema extends z.ZodTypeAny> {
  event: H3Event
  schema: TSchema
  handler: (parsed: z.infer<TSchema>) => unknown | Promise<unknown>
  mode?: Modo
  status?: number
  buildInput?: (event: H3Event) => unknown | Promise<unknown>
}

export function formatZodError(error: z.ZodError): string {
  const mensagens = error.issues.map((issue) => issue.message)
  return mensagens.join(' ') || 'Dados inválidos.'
}

export async function defineHandler<TSchema extends z.ZodTypeAny>(opts: Options<TSchema>) {
  const { event, schema, handler, status = 200 } = opts

  try {
    let input: unknown

    if (opts.buildInput) {
      input = await opts.buildInput(event)
    } else if (opts.mode === 'query') {
      input = getQuery(event)
    } else if (opts.mode === 'params') {
      input = getRouterParams(event)
    } else {
      input = await readBody(event).catch(() => ({}))
    }

    const parsed = schema.safeParse(input)
    if (!parsed.success) {
      return fail(event, 400, 'INVALID_INPUT', formatZodError(parsed.error))
    }

    const result = await handler(parsed.data)
    return ok(event, result, status)
  } catch (error) {
    return handleError(event, error)
  }
}

export function handleError(event: H3Event, error: unknown) {
  if (error instanceof AppError) {
    return fail(event, error.statusCode, error.code, error.message)
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return fail(event, 409, 'DUPLICATED_KEY', 'Registro duplicado.')
    }
    if (error.code === 'P2025') {
      return fail(event, 404, 'NOT_FOUND', 'Registro não encontrado.')
    }
  }

  console.error('[server] erro inesperado:', error)
  return fail(event, 500, 'INTERNAL_ERROR', 'Ocorreu um erro inesperado.')
}
