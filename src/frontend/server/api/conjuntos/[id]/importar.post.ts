import { getRouterParam, readMultipartFormData } from 'h3'
import { handleError, formatZodError } from '../../../utils/handler'
import { fail } from '../../../utils/response'
import { conjuntosSchemas } from '../../../modules/conjuntos/schemas'
import * as chavesController from '../../../modules/chaves/controller'

const TAMANHO_MAXIMO_BYTES = 1024 * 1024

export default defineEventHandler(async (event) => {
  try {
    const params = { id: getRouterParam(event, 'id') }
    const parsed = conjuntosSchemas.parametroConjuntoRota.safeParse(params)

    if (!parsed.success) {
      return fail(event, 400, 'INVALID_INPUT', formatZodError(parsed.error))
    }

    const partes = await readMultipartFormData(event).catch(() => null)
    const arquivo = partes?.find((p) => p.name === 'file') ?? partes?.[0]

    if (!arquivo || !arquivo.data || arquivo.data.length === 0) {
      return fail(event, 400, 'INVALID_INPUT', 'Envie um arquivo .env para importar.')
    }

    if (arquivo.data.length > TAMANHO_MAXIMO_BYTES) {
      return fail(event, 400, 'INVALID_INPUT', 'O arquivo excede o tamanho máximo de 1 MB.')
    }

    const tipoAceito =
      arquivo.type === 'text/plain' ||
      arquivo.type === 'application/octet-stream' ||
      arquivo.type === '' ||
      !arquivo.type

    if (!tipoAceito) {
      return fail(event, 400, 'INVALID_INPUT', 'Tipo de arquivo não suportado. Envie um arquivo de texto (.env).')
    }

    const texto = Buffer.from(arquivo.data).toString('utf-8')

    return chavesController.importar(event, { conjuntoId: parsed.data.id, texto })
  } catch (error) {
    return handleError(event, error)
  }
})
