import { getRouterParam, readBody } from 'h3'
import { defineHandler } from '../../../../utils/handler'
import { chavesSchemas } from '../../../../modules/chaves/schemas'
import * as chavesController from '../../../../modules/chaves/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: chavesSchemas.editarInputRota,
    buildInput: async (e) => ({
      id: getRouterParam(e, 'id'),
      chaveId: getRouterParam(e, 'chaveId'),
      ...(await readBody(e).catch(() => ({}))),
    }),
    handler: (parsed) => chavesController.editar(event, parsed),
  }),
)
