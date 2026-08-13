import { prisma } from '../../utils/prisma'
import { AppError } from '../../utils/errors'
import { hashSenha, verificarSenha } from '../../utils/auth'
import type { AlterarCredenciaisInput, LoginInput, UsuarioDTO } from './types'

function normalizarEmail(email: string): string {
  return email.trim().toLowerCase()
}

function mapUsuario(usuario: {
  id: string
  email: string
  createdAt: Date
  updatedAt: Date
}): UsuarioDTO {
  return {
    id: usuario.id,
    email: usuario.email,
    createdAt: usuario.createdAt.toISOString(),
    updatedAt: usuario.updatedAt.toISOString(),
  }
}

export async function login(input: LoginInput): Promise<UsuarioDTO> {
  const usuario = await prisma.usuario.findUnique({
    where: { emailNormalizado: normalizarEmail(input.email) },
  })

  if (!usuario || !verificarSenha(input.senha, usuario.senhaHash)) {
    throw new AppError('INVALID_CREDENTIALS', 'E-mail ou senha inválidos.', 401)
  }

  return mapUsuario(usuario)
}

export async function obterUsuarioPorId(id: string): Promise<UsuarioDTO> {
  const usuario = await prisma.usuario.findUnique({ where: { id } })

  if (!usuario) {
    throw new AppError('NOT_FOUND', 'Usuário não encontrado.', 404)
  }

  return mapUsuario(usuario)
}

export async function alterarCredenciais(
  usuarioId: string,
  input: AlterarCredenciaisInput,
): Promise<UsuarioDTO> {
  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } })

  if (!usuario) {
    throw new AppError('NOT_FOUND', 'Usuário não encontrado.', 404)
  }

  if (!verificarSenha(input.senhaAtual, usuario.senhaHash)) {
    throw new AppError('INVALID_CREDENTIALS', 'Senha atual incorreta.', 401)
  }

  const data: { email?: string; emailNormalizado?: string; senhaHash?: string } = {}

  if (input.email) {
    const emailNormalizado = normalizarEmail(input.email)
    const existente = await prisma.usuario.findUnique({ where: { emailNormalizado } })

    if (existente && existente.id !== usuarioId) {
      throw new AppError('DUPLICATED_KEY', 'Já existe uma conta com esse e-mail.', 409)
    }

    data.email = input.email.trim()
    data.emailNormalizado = emailNormalizado
  }

  if (input.novaSenha) {
    data.senhaHash = hashSenha(input.novaSenha)
  }

  const atualizado = await prisma.usuario.update({
    where: { id: usuarioId },
    data,
  })

  return mapUsuario(atualizado)
}
