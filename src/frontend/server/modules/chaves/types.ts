import type { z } from 'zod'
import { buscaGlobalRota, criarInput, editarInput, listarInputRota } from './schemas'

export type CriarChaveInput = z.infer<typeof criarInput>
export type EditarChaveInput = z.infer<typeof editarInput>
export type ListarChavesInput = z.infer<typeof listarInputRota>
export type BuscaGlobalInput = z.infer<typeof buscaGlobalRota>

export interface ChaveDTO {
  id: string
  conjuntoId: string
  nome: string
  valor: string
  createdAt: string
  updatedAt: string
}

export interface ListarChavesResultado {
  items: ChaveDTO[]
  total: number
}

export interface BuscaGlobalItemDTO {
  id: string
  conjuntoId: string
  conjuntoNome: string
  nome: string
  valor: string
}

export interface ResumoImportacao {
  importadas: number
  ignoradas: number
  invalidas: number
}
