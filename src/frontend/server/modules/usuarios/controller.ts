import type { H3Event } from 'h3'
import * as service from './service'
import { criarSessao, encerrarSessao, requerUsuarioId } from '../../utils/auth'
import type { AlterarCredenciaisInput, LoginInput } from './types'

export async function login(event: H3Event, input: LoginInput) {
  const usuario = await service.login(input)
  await criarSessao(event, usuario.id)
  return usuario
}

export async function logout(event: H3Event) {
  await encerrarSessao(event)
  return { ok: true }
}

export async function me(event: H3Event) {
  const usuarioId = await requerUsuarioId(event)
  return service.obterUsuarioPorId(usuarioId)
}

export async function alterarCredenciais(event: H3Event, input: AlterarCredenciaisInput) {
  const usuarioId = await requerUsuarioId(event)
  return service.alterarCredenciais(usuarioId, input)
}
