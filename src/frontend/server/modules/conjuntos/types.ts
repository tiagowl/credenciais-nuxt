import type { z } from 'zod'
import { buscarInput, criarInput, editarInput } from './schemas'

export type CriarConjuntoInput = z.infer<typeof criarInput>
export type EditarConjuntoInput = z.infer<typeof editarInput>
export type BuscarConjuntosInput = z.infer<typeof buscarInput>

export interface ConjuntoDTO {
  id: string
  nome: string
  contagemChaves: number
  createdAt: string
  updatedAt: string
}
