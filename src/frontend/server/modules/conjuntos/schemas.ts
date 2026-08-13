import { z } from 'zod'

export const nomeConjuntoSchema = z
  .string({ required_error: 'O nome do conjunto é obrigatório.' })
  .trim()
  .min(1, 'O nome do conjunto é obrigatório.')
  .max(100, 'O nome deve ter no máximo 100 caracteres.')

export const criarInput = z.object({
  nome: nomeConjuntoSchema,
})

export const editarInput = z.object({
  nome: nomeConjuntoSchema,
})

export const editarInputRota = editarInput.extend({
  id: z.string().min(1),
})

export const parametroConjuntoRota = z.object({
  id: z.string().min(1),
})

export const buscarInput = z.object({
  q: z.string().trim().max(100).optional(),
})

export const conjuntosSchemas = {
  criarInput,
  editarInput,
  editarInputRota,
  parametroConjuntoRota,
  buscarInput,
}
