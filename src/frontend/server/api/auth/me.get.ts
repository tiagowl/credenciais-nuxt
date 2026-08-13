import { defineEventHandler } from 'h3'
import { handleError } from '../../utils/handler'
import * as usuariosController from '../../modules/usuarios/controller'

export default defineEventHandler((event) =>
  usuariosController.me(event).catch((error) => handleError(event, error)),
)
