export type EnvImportPolicy = 'ignore' | 'overwrite'

export interface DotenvEntry {
  nome: string
  valor: string
}

export interface ParseResult {
  chaves: DotenvEntry[]
  invalidas: string[]
}
