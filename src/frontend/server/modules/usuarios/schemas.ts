import { z } from 'zod'

const emailSchema = z
  .string({ required_error: 'O e-mail é obrigatório.' })
  .trim()
  .min(1, 'O e-mail é obrigatório.')
  .max(254, 'O e-mail deve ter no máximo 254 caracteres.')
  .email('Informe um e-mail válido.')

const senhaSchema = z
  .string({ required_error: 'A senha é obrigatória.' })
  .min(1, 'A senha é obrigatória.')
  .max(200, 'A senha deve ter no máximo 200 caracteres.')

export const loginInput = z.object({
  email: emailSchema,
  senha: senhaSchema,
})

export const alterarCredenciaisInput = z
  .object({
    email: emailSchema.optional(),
    senhaAtual: senhaSchema,
    novaSenha: z
      .string()
      .min(8, 'A nova senha deve ter no mínimo 8 caracteres.')
      .max(200, 'A nova senha deve ter no máximo 200 caracteres.')
      .optional(),
  })
  .refine((dados) => dados.email !== undefined || dados.novaSenha !== undefined, {
    message: 'Informe um novo e-mail ou uma nova senha.',
    path: ['email'],
  })

export const usuariosSchemas = {
  loginInput,
  alterarCredenciaisInput,
}
