import { defineHandler } from '../../utils/handler'
import { conjuntosSchemas } from '../../modules/conjuntos/schemas'
import * as conjuntosController from '../../modules/conjuntos/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: conjuntosSchemas.criarInput,
    handler: (parsed) => conjuntosController.criar(event, parsed),
    status: 201,
  }),
)
