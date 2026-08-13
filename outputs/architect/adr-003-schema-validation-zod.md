# ADR-003 — Validação de Dados com Schemas (Zod) nas API Routes

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O Product Owner exige (RNF3) que os dados sejam validados com **schemas** antes de executar o controller nas API routes, e (RNF6) que o backend não confie apenas no frontend. Os critérios de aceitação definem regras de nome (obrigatório, 1–100 chars), formato e duplicidade (US-01/US-05/US-07), além de casos extremos de `.env`.

**Decisão:** Usar **Zod** como biblioteca de schemas, com validação **obrigatória em todas as API routes** antes do controller, via helper `defineHandler`.

```ts
// utils/handler.ts (Template Method)
export async function defineHandler<TSchema>(opts: {
  event: H3Event
  schema: ZodSchema<TSchema>           // aplica parse antes do controller
  handler: (parsed: TSchema, ctx: Ctx) => unknown
}): Promise<unknown> {
  const parsed = await opts.schema.safeParseAsync(input)
  if (!parsed.success) return fail(event, 400, 'INVALID_INPUT', mensagemDetalhada(parsed.error))
  return opts.handler(parsed.data, ctx)
}
```

**Regras de validação (alinhadas aos critérios de aceitação):**
- Nome do conjunto: `string.trim().min(1).max(100)`, não vazio/espacos.
- Nome da chave: `string.trim().min(1).max(100)`, sem duplicidade no conjunto (case-insensitive).
- Valor da chave: string, pode ser vazio; qualquer tamanho aceito pelo banco.
- Query de busca: `q?: string` com trim; páginas/limits numéricos.
- Upload `.env`: verificação de tipo/arquivo e tamanho (ADR-005).

**Consequências:**
- **Positivas:** contratos declarativos, tipos inferidos (types.ts derivados), erros `400` consistentes e mensagens claras, evita payloads malformados, testável isoladamente.
- **Negativas:** dependência adicional (Zod); validação duplicada com os tipos TS se mal usada (mitigado: tipos sempre inferidos dos schemas).
- **Reversão:** trocar por outra lib (Joi/Yup/Valibot) mantendo o padrão de `schemas.ts`.
