import { defineHandler } from '../../utils/handler'
import { conjuntosSchemas } from '../../modules/conjuntos/schemas'
import * as conjuntosController from '../../modules/conjuntos/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: conjuntosSchemas.buscarInput,
    mode: 'query',
    handler: (parsed) => conjuntosController.listar(event, parsed),
  }),
)
