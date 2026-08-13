import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'
import { deleteCookie, getCookie, setCookie } from 'h3'
import { prisma } from './prisma'
import { AppError } from './errors'

export const NOME_COOKIE_SESSAO = 'credenciais_sessao'
const DURACAO_SESSAO_MS = 7 * 24 * 60 * 60 * 1000
const DURACAO_COOKIE_S = 60 * 60 * 24 * 7

const N = 16384
const R = 8
const P = 1
const KEY_LENGTH = 64
const PREFIXO_HASH = `scrypt$${N}$${R}$${P}`

export function hashSenha(senha: string): string {
  const salt = randomBytes(16)
  const derivada = scryptSync(senha, salt, KEY_LENGTH, { N, r: R, p: P })
  return `${PREFIXO_HASH}$${salt.toString('base64')}$${derivada.toString('base64')}`
}

export function verificarSenha(senha: string, hash: string): boolean {
  const partes = hash.split('$')
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false

  const saltB64 = partes[4]
  const hashB64 = partes[5]
  if (!saltB64 || !hashB64) return false

  const salt = Buffer.from(saltB64, 'base64')
  const esperado = Buffer.from(hashB64, 'base64')
  const calculado = scryptSync(senha, salt, esperado.length, {
    N: Number(partes[1]),
    r: Number(partes[2]),
    p: Number(partes[3]),
  })

  if (calculado.length !== esperado.length) return false
  return timingSafeEqual(calculado, esperado)
}

function gerarTokenSessao(): string {
  return randomBytes(32).toString('hex')
}

export async function criarSessao(event: H3Event, usuarioId: string) {
  const token = gerarTokenSessao()

  await prisma.sessao.create({
    data: {
      token,
      usuarioId,
      expiresAt: new Date(Date.now() + DURACAO_SESSAO_MS),
    },
  })

  setCookie(event, NOME_COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURACAO_COOKIE_S,
  })

  return token
}

export async function encerrarSessao(event: H3Event) {
  const token = getCookie(event, NOME_COOKIE_SESSAO)
  if (token) {
    await prisma.sessao.deleteMany({ where: { token } })
  }
  deleteCookie(event, NOME_COOKIE_SESSAO, { path: '/' })
}

export async function obterSessaoValida(event: H3Event): Promise<{ token: string; usuarioId: string } | null> {
  const token = getCookie(event, NOME_COOKIE_SESSAO)
  if (!token) return null

  const sessao = await prisma.sessao.findUnique({ where: { token } })
  if (!sessao) return null

  if (sessao.expiresAt.getTime() < Date.now()) {
    await prisma.sessao.delete({ where: { token } }).catch(() => {})
    return null
  }

  return { token, usuarioId: sessao.usuarioId }
}

export async function requerUsuarioId(event: H3Event): Promise<string> {
  const sessao = await obterSessaoValida(event)
  if (!sessao) {
    throw new AppError('UNAUTHENTICATED', 'Não autenticado.', 401)
  }
  return sessao.usuarioId
}
