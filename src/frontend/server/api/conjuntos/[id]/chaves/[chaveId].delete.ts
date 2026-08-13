import { defineHandler } from '../../../../utils/handler'
import { chavesSchemas } from '../../../../modules/chaves/schemas'
import * as chavesController from '../../../../modules/chaves/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: chavesSchemas.parametroChaveRota,
    mode: 'params',
    handler: (parsed) => chavesController.excluir(event, parsed),
  }),
)
