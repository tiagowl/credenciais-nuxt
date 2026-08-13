export function formatarContagem(total: number): string {
  return `${total} ${total === 1 ? 'chave' : 'chaves'}`
}

export function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function sanitizarNomeArquivo(nome: string): string {
  const limpo = nome
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return limpo.slice(0, 50) || 'conjunto'
}

export function erroMsg(err: unknown): string {
  if (err instanceof Error && err.message) return err.message
  return 'Ocorreu um erro inesperado.'
}
