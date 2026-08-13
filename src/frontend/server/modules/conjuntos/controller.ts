import type { H3Event } from 'h3'
import { setHeader } from 'h3'
import * as service from './service'
import { requerUsuarioId } from '../../utils/auth'
import { serializeEnv } from '../dotenv-parser/parser'
import type { BuscarConjuntosInput, CriarConjuntoInput, EditarConjuntoInput } from './types'

export async function listar(event: H3Event, input: BuscarConjuntosInput) {
  const usuarioId = await requerUsuarioId(event)
  return service.listar(usuarioId, input)
}

export async function obter(event: H3Event, input: { id: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.obter(usuarioId, input.id)
}

export async function criar(event: H3Event, input: CriarConjuntoInput) {
  const usuarioId = await requerUsuarioId(event)
  return service.criar(usuarioId, input)
}

export async function editar(event: H3Event, input: EditarConjuntoInput & { id: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.editar(usuarioId, input.id, { nome: input.nome })
}

export async function excluir(event: H3Event, input: { id: string }) {
  const usuarioId = await requerUsuarioId(event)
  return service.excluir(usuarioId, input.id)
}

export async function exportarEnv(event: H3Event, input: { id: string }) {
  const usuarioId = await requerUsuarioId(event)
  const { nome, chaves } = await service.listarChavesParaExportar(usuarioId, input.id)

  const nomeArquivo = sanitizarNomeArquivo(nome)

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="${nomeArquivo}.env"`)

  return serializeEnv(chaves)
}

function sanitizarNomeArquivo(nome: string): string {
  const limpo = nome
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return limpo.slice(0, 50) || 'conjunto'
}
