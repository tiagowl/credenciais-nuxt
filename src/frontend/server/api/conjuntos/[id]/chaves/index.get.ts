import { getQuery, getRouterParam } from 'h3'
import { defineHandler } from '../../../../utils/handler'
import { chavesSchemas } from '../../../../modules/chaves/schemas'
import * as chavesController from '../../../../modules/chaves/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: chavesSchemas.listarInputRota,
    buildInput: (event) => {
      const { q } = getQuery(event)
      return {
        id: getRouterParam(event, 'id') ?? '',
        q: typeof q === 'string' && q.length > 0 ? q : undefined,
      }
    },
    handler: (parsed) => chavesController.listar(event, parsed),
  }),
)
