import { getRouterParam, readBody } from 'h3'
import { defineHandler } from '../../utils/handler'
import { conjuntosSchemas } from '../../modules/conjuntos/schemas'
import * as conjuntosController from '../../modules/conjuntos/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: conjuntosSchemas.editarInputRota,
    buildInput: async (e) => ({
      id: getRouterParam(e, 'id'),
      ...(await readBody(e).catch(() => ({}))),
    }),
    handler: (parsed) => conjuntosController.editar(event, parsed),
  }),
)
