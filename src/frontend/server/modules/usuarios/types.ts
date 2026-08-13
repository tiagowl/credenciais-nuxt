import type { z } from 'zod'
import { alterarCredenciaisInput, loginInput } from './schemas'

export type LoginInput = z.infer<typeof loginInput>
export type AlterarCredenciaisInput = z.infer<typeof alterarCredenciaisInput>

export interface UsuarioDTO {
  id: string
  email: string
  createdAt: string
  updatedAt: string
}
