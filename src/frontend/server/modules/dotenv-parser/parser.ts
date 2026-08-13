import type { DotenvEntry, ParseResult } from './types'

const NOME_PADRAO = /^[A-Za-z_][A-Za-z0-9_.]*$/

/**
 * Faz o parse de um arquivo `.env` (formato `NOME=valor`).
 *
 * Regras (ADR-005 / RF6):
 * - Linhas `NOME=valor` válidas viram entradas (nome trimado, valor preservado após o primeiro `=`).
 * - Comentários (`#`) e linhas em branco são ignorados.
 * - Suporta `export NOME=valor` e valores entre aspas simples/duplas.
 * - Decodifica `\n`, `\r`, `\t`, `\"`, `\\` e `\uXXXX` em valores com aspas duplas.
 * - Linhas malformadas são registradas como "não importadas" (sem expor o valor — ADR-004).
 */
export function parseEnv(texto: string): ParseResult {
  const chaves: DotenvEntry[] = []
  const invalidas: string[] = []
  const linhas = texto.split(/\r?\n/)

  for (let i = 0; i < linhas.length; i++) {
    const linhaOriginal = linhas[i]
    if (linhaOriginal === undefined) continue
    const trimada = linhaOriginal.trim()

    if (trimada === '' || trimada.startsWith('#')) continue

    let linha = linhaOriginal
    if (trimada.startsWith('export ')) {
      linha = linha.replace(/^\s*export\s+/, '')
    }

    const idxIgual = linha.indexOf('=')
    if (idxIgual === -1) {
      invalidas.push(`Linha ${i + 1}`)
      continue
    }

    const nome = linha.slice(0, idxIgual).trim()
    let valor = linha.slice(idxIgual + 1).trim()

    if (!nome || !NOME_PADRAO.test(nome)) {
      invalidas.push(`Linha ${i + 1}`)
      continue
    }

    if (valor.length >= 2) {
      const primeiro = valor[0]
      const ultimo = valor[valor.length - 1]
      if ((primeiro === '"' && ultimo === '"') || (primeiro === "'" && ultimo === "'")) {
        const aspas = primeiro
        valor = valor.slice(1, -1)
        if (aspas === '"') {
          valor = valor
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\')
            .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
        }
      }
    }

    chaves.push({ nome, valor })
  }

  return { chaves, invalidas }
}

/**
 * Serializa chaves para o formato `.env` (NOME=valor), ordenado por nome
 * e com escape correto de valores que contenham caracteres especiais (ADR-005 / RF7).
 */
export function serializeEnv(chaves: DotenvEntry[]): string {
  const ordenadas = [...chaves].sort((a, b) => a.nome.localeCompare(b.nome))
  const linhas = ordenadas.map(({ nome, valor }) => `${nome}=${escapeValor(valor)}`)
  return linhas.length > 0 ? `${linhas.join('\n')}\n` : ''
}

function escapeValor(valor: string): string {
  if (valor === '') return '""'

  const precisaAspas = /[\s#"\\\n\r\t]/.test(valor)
  if (!precisaAspas) return valor

  const escapado = valor
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')

  return `"${escapado}"`
}
