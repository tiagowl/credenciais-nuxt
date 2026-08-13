import { getRouterParam } from 'h3'
import { handleError, formatZodError } from '../../../utils/handler'
import { fail } from '../../../utils/response'
import { conjuntosSchemas } from '../../../modules/conjuntos/schemas'
import * as conjuntosController from '../../../modules/conjuntos/controller'

export default defineEventHandler((event) => {
  const params = { id: getRouterParam(event, 'id') }
  const parsed = conjuntosSchemas.parametroConjuntoRota.safeParse(params)

  if (!parsed.success) {
    return fail(event, 400, 'INVALID_INPUT', formatZodError(parsed.error))
  }

  return conjuntosController.exportarEnv(event, parsed.data).catch((error) => handleError(event, error))
})
