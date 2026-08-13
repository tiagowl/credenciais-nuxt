import { z } from 'zod'

export const nomeChaveSchema = z
  .string({ required_error: 'O nome da chave é obrigatório.' })
  .trim()
  .min(1, 'O nome da chave é obrigatório.')
  .max(100, 'O nome deve ter no máximo 100 caracteres.')

export const valorSchema = z
  .string()
  .max(10000, 'O valor informado é muito longo.')

export const criarInput = z.object({
  nome: nomeChaveSchema,
  valor: valorSchema.optional(),
})

export const criarInputRota = criarInput.extend({
  id: z.string().min(1),
})

export const editarInput = z.object({
  nome: nomeChaveSchema,
  valor: valorSchema.optional(),
})

export const editarInputRota = editarInput.extend({
  id: z.string().min(1),
  chaveId: z.string().min(1),
})

export const listarInputRota = z.object({
  id: z.string().min(1),
  q: z.string().trim().max(100).optional(),
})

export const parametroChaveRota = z.object({
  id: z.string().min(1),
  chaveId: z.string().min(1),
})

export const buscaGlobalRota = z.object({
  q: z.string().trim().max(100).optional(),
})

export const chavesSchemas = {
  criarInput,
  criarInputRota,
  editarInput,
  editarInputRota,
  listarInputRota,
  parametroChaveRota,
  buscaGlobalRota,
}
