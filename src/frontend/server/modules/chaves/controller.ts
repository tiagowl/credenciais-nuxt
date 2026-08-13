import type { H3Event } from 'h3'
import * as service from './service'
import { requerUsuarioId } from '../../utils/auth'
import { parseEnv } from '../dotenv-parser/parser'
import type { BuscaGlobalInput, CriarChaveInput, EditarChaveInput, ListarChavesInput } from './types'

export async function listar(event: H3Event, input: ListarChavesInput) {
  const usuarioId = await requerUsuarioId(event)
  return service.listarPorConjunto(usuarioId, input)
}

export async function criar(event: H3Event, input: CriarChaveInput & { id: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.criar(usuarioId, input.id, { nome: input.nome, valor: input.valor })
}

export async function editar(event: H3Event, input: EditarChaveInput & { id: string; chaveId: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.editar(usuarioId, input.id, input.chaveId, { nome: input.nome, valor: input.valor })
}

export async function excluir(event: H3Event, input: { id: string; chaveId: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.excluir(usuarioId, input.id, input.chaveId)
}

export async function importar(event: H3Event, input: { conjuntoId: string; texto: string }) {
  const usuarioId = await requerUsuarioId(event)
  const { chaves, invalidas } = parseEnv(input.texto)
  const resultado = await service.importar(usuarioId, input.conjuntoId, chaves)
  return { ...resultado, invalidas: invalidas.length }
}

export async function buscaGlobal(event: H3Event, input: BuscaGlobalInput) {
  const usuarioId = await requerUsuarioId(event)
  return service.buscaGlobal(usuarioId, input)
}
