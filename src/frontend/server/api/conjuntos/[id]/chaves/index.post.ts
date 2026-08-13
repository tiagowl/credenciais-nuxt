import { getRouterParam, readBody } from 'h3'
import { defineHandler } from '../../../../utils/handler'
import { chavesSchemas } from '../../../../modules/chaves/schemas'
import * as chavesController from '../../../../modules/chaves/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: chavesSchemas.criarInputRota,
    buildInput: async (e) => ({
      id: getRouterParam(e, 'id'),
      ...(await readBody(e).catch(() => ({}))),
    }),
    handler: (parsed) => chavesController.criar(event, parsed),
    status: 201,
  }),
)
