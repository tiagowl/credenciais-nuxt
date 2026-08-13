const PADRAO = {
  length: 32,
  lower: true,
  upper: true,
  numbers: true,
  symbols: true,
} as const

export interface OpcoesGeracao {
  length?: number
  lower?: boolean
  upper?: boolean
  numbers?: boolean
  symbols?: boolean
}

export function useRandomValue() {
  function gerar(opts?: OpcoesGeracao): string {
    const length = Math.min(128, Math.max(8, opts?.length ?? PADRAO.length))

    let charset = ''
    if (opts?.lower ?? PADRAO.lower) charset += 'abcdefghijklmnopqrstuvwxyz'
    if (opts?.upper ?? PADRAO.upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if (opts?.numbers ?? PADRAO.numbers) charset += '0123456789'
    if (opts?.symbols ?? PADRAO.symbols) charset += '!@#$%^&*()-_=+[]{}'

    if (!charset) charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

    const bytes = crypto.getRandomValues(new Uint32Array(length))
    return Array.from(bytes, (b) => charset[b % charset.length]).join('')
  }

  return { gerar }
}
