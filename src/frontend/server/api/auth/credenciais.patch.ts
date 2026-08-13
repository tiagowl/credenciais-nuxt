import { defineHandler } from '../../utils/handler'
import { usuariosSchemas } from '../../modules/usuarios/schemas'
import * as usuariosController from '../../modules/usuarios/controller'

export default defineEventHandler((event) =>
  defineHandler({
    event,
    schema: usuariosSchemas.alterarCredenciaisInput,
    handler: (parsed) => usuariosController.alterarCredenciais(event, parsed),
  }),
)
