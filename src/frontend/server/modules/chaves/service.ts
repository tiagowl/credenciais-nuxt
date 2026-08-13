import { prisma } from '../../utils/prisma'
import { AppError } from '../../utils/errors'
import { normalizarNome } from '../../utils/normalize'
import type { BuscaGlobalInput, ChaveDTO, CriarChaveInput, EditarChaveInput, ListarChavesInput, ListarChavesResultado } from './types'

function mapChave(chave: {
  id: string
  conjuntoId: string
  nome: string
  valor: string
  createdAt: Date
  updatedAt: Date
}): ChaveDTO {
  return {
    id: chave.id,
    conjuntoId: chave.conjuntoId,
    nome: chave.nome,
    valor: chave.valor,
    createdAt: chave.createdAt.toISOString(),
    updatedAt: chave.updatedAt.toISOString(),
  }
}

async function validarConjunto(usuarioId: string, conjuntoId: string) {
  const conjunto = await prisma.conjunto.findFirst({
    where: { id: conjuntoId, usuarioId },
  })
  if (!conjunto) {
    throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)
  }
  return conjunto
}

export async function listarPorConjunto(usuarioId: string, input: ListarChavesInput): Promise<ListarChavesResultado> {
  await validarConjunto(usuarioId, input.id)

  const where = {
    conjuntoId: input.id,
    ...(input.q
      ? { nomeNormalizado: { contains: normalizarNome(input.q) } }
      : {}),
  }

  const [items, total] = await Promise.all([
    prisma.chave.findMany({
      where,
      orderBy: { nome: 'asc' },
    }),
    prisma.chave.count({ where }),
  ])

  return { items: items.map(mapChave), total }
}

export async function criar(usuarioId: string, conjuntoId: string, input: CriarChaveInput): Promise<ChaveDTO> {
  await validarConjunto(usuarioId, conjuntoId)

  const nomeNormalizado = normalizarNome(input.nome)

  const existente = await prisma.chave.findFirst({
    where: { conjuntoId, nomeNormalizado },
  })

  if (existente) {
    throw new AppError('DUPLICATED_KEY', 'Já existe uma chave com esse nome neste conjunto.', 409)
  }

  const criada = await prisma.chave.create({
    data: {
      conjuntoId,
      nome: input.nome,
      nomeNormalizado,
      valor: input.valor ?? '',
    },
  })

  return mapChave(criada)
}

export async function editar(usuarioId: string, conjuntoId: string, chaveId: string, input: EditarChaveInput): Promise<ChaveDTO> {
  await validarConjunto(usuarioId, conjuntoId)

  const chave = await prisma.chave.findFirst({
    where: { id: chaveId, conjuntoId },
  })

  if (!chave) {
    throw new AppError('NOT_FOUND', 'Chave não encontrada.', 404)
  }

  const nomeNormalizado = normalizarNome(input.nome)

  const duplicada = await prisma.chave.findFirst({
    where: { conjuntoId, nomeNormalizado, id: { not: chaveId } },
  })

  if (duplicada) {
    throw new AppError('DUPLICATED_KEY', 'Já existe uma chave com esse nome neste conjunto.', 409)
  }

  const atualizada = await prisma.chave.update({
    where: { id: chaveId },
    data: {
      nome: input.nome,
      nomeNormalizado,
      valor: input.valor ?? chave.valor,
    },
  })

  return mapChave(atualizada)
}

export async function excluir(usuarioId: string, conjuntoId: string, chaveId: string): Promise<{ id: string }> {
  await validarConjunto(usuarioId, conjuntoId)

  const chave = await prisma.chave.findFirst({
    where: { id: chaveId, conjuntoId },
  })

  if (!chave) {
    throw new AppError('NOT_FOUND', 'Chave não encontrada.', 404)
  }

  await prisma.chave.delete({ where: { id: chaveId } })

  return { id: chaveId }
}

export async function buscaGlobal(usuarioId: string, input: BuscaGlobalInput) {
  const termo = input.q ? normalizarNome(input.q) : ''

  if (!termo) return []

  const items = await prisma.chave.findMany({
    where: {
      nomeNormalizado: { contains: termo },
      conjunto: { usuarioId },
    },
    include: { conjunto: { select: { id: true, nome: true } } },
    orderBy: { nome: 'asc' },
  })

  return items.map((c) => ({
    id: c.id,
    conjuntoId: c.conjuntoId,
    conjuntoNome: c.conjunto.nome,
    nome: c.nome,
    valor: c.valor,
  }))
}

export async function importar(
  usuarioId: string,
  conjuntoId: string,
  chaves: { nome: string; valor: string }[],
): Promise<{ importadas: number; ignoradas: number }> {
  await validarConjunto(usuarioId, conjuntoId)

  const existentes = await prisma.chave.findMany({
    where: { conjuntoId },
    select: { nomeNormalizado: true },
  })

  const nomesExistentes = new Set(existentes.map((c) => c.nomeNormalizado))
  const aImportar: { nome: string; nomeNormalizado: string; valor: string; conjuntoId: string }[] = []

  let importadas = 0
  let ignoradas = 0

  for (const chave of chaves) {
    const nomeNormalizado = normalizarNome(chave.nome)

    if (nomesExistentes.has(nomeNormalizado)) {
      ignoradas++
      continue
    }

    aImportar.push({
      nome: chave.nome,
      nomeNormalizado,
      valor: chave.valor,
      conjuntoId,
    })
    nomesExistentes.add(nomeNormalizado)
    importadas++
  }

  if (aImportar.length > 0) {
    await prisma.chave.createMany({ data: aImportar })
  }

  return { importadas, ignoradas }
}
