import { defineHandler } from '../../utils/handler'
import { chavesSchemas } from '../../modules/chaves/schemas'
import * as chavesController from '../../modules/chaves/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: chavesSchemas.buscaGlobalRota,
    mode: 'query',
    handler: (parsed) => chavesController.buscaGlobal(event, parsed),
  }),
)
