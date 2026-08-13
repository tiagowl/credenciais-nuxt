export const MASCARA_PADRAO = '••••••••'

export function mascararValor(valor: string): string {
  if (valor === '') return '(sem valor)'
  return MASCARA_PADRAO
}
