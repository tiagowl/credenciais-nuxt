import { prisma } from '../../utils/prisma'
import { AppError } from '../../utils/errors'
import { normalizarNome } from '../../utils/normalize'
import type { ConjuntoDTO } from './types'
import type { BuscarConjuntosInput, CriarConjuntoInput, EditarConjuntoInput } from './types'

function mapConjunto(conjunto: {
  id: string
  nome: string
  createdAt: Date
  updatedAt: Date
  contagemChaves?: number
}): ConjuntoDTO {
  return {
    id: conjunto.id,
    nome: conjunto.nome,
    contagemChaves: conjunto.contagemChaves ?? 0,
    createdAt: conjunto.createdAt.toISOString(),
    updatedAt: conjunto.updatedAt.toISOString(),
  }
}

export async function listar(usuarioId: string, input: BuscarConjuntosInput): Promise<ConjuntoDTO[]> {
  const where = {
    usuarioId,
    ...(input.q
      ? { nomeNormalizado: { contains: normalizarNome(input.q) } }
      : {}),
  }

  const conjuntos = await prisma.conjunto.findMany({
    where,
    orderBy: { nome: 'asc' },
    include: { _count: { select: { chaves: true } } },
  })

  return conjuntos.map((c) =>
    mapConjunto({ ...c, contagemChaves: c._count.chaves }),
  )
}

export async function obter(usuarioId: string, id: string): Promise<ConjuntoDTO> {
  const conjunto = await prisma.conjunto.findFirst({
    where: { id, usuarioId },
    include: { _count: { select: { chaves: true } } },
  })

  if (!conjunto) {
    throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)
  }

  return mapConjunto({ ...conjunto, contagemChaves: conjunto._count.chaves })
}

export async function criar(usuarioId: string, input: CriarConjuntoInput): Promise<ConjuntoDTO> {
  const nomeNormalizado = normalizarNome(input.nome)

  const existente = await prisma.conjunto.findFirst({
    where: { usuarioId, nomeNormalizado },
  })

  if (existente) {
    throw new AppError('DUPLICATED_KEY', 'Já existe um conjunto com esse nome.', 409)
  }

  const criado = await prisma.conjunto.create({
    data: { usuarioId, nome: input.nome, nomeNormalizado },
  })

  return mapConjunto(criado)
}

export async function editar(usuarioId: string, id: string, input: EditarConjuntoInput): Promise<ConjuntoDTO> {
  const existente = await prisma.conjunto.findFirst({ where: { id, usuarioId } })

  if (!existente) {
    throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)
  }

  const nomeNormalizado = normalizarNome(input.nome)

  const duplicado = await prisma.conjunto.findFirst({
    where: { usuarioId, nomeNormalizado, id: { not: id } },
  })

  if (duplicado) {
    throw new AppError('DUPLICATED_KEY', 'Já existe um conjunto com esse nome.', 409)
  }

  const atualizado = await prisma.conjunto.update({
    where: { id },
    data: { nome: input.nome, nomeNormalizado },
  })

  return mapConjunto(atualizado)
}

export async function excluir(usuarioId: string, id: string): Promise<{ id: string }> {
  const existente = await prisma.conjunto.findFirst({ where: { id, usuarioId } })

  if (!existente) {
    throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)
  }

  await prisma.$transaction(async (tx) => {
    await tx.chave.deleteMany({ where: { conjuntoId: id } })
    await tx.conjunto.delete({ where: { id } })
  })

  return { id }
}

export async function listarChavesParaExportar(usuarioId: string, id: string): Promise<{
  nome: string
  chaves: { nome: string; valor: string }[]
}> {
  const conjunto = await prisma.conjunto.findFirst({
    where: { id, usuarioId },
    include: {
      chaves: {
        select: { nome: true, valor: true },
        orderBy: { nome: 'asc' },
      },
    },
  })

  if (!conjunto) {
    throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)
  }

  return { nome: conjunto.nome, chaves: conjunto.chaves }
}
