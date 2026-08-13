# Padrões de Design e Arquiteturais — Gerenciamento de Chaves

**Agente:** Arquiteto de Software
**Data:** 2026-08-13
**Status:** Aprovado para implementação
**Aplicável a:** Backend (`src/frontend/server`) e Frontend (`src/frontend/app`)

---

## 1. Padrões Arquiteturais

### 1.1 Camadas dentro do módulo (RNF3/RNF7)

Cada módulo de domínio segue o padrão **Controller → Service → Persistência** (espinha dorsal dos módulos backend).

```
API Route (HTTP) → Schemas (validação) → Controller (orquestração) → Service (regras de negócio) → Prisma (dados)
```

- **Controller:** somente traduz HTTP — extrai/parsea body/params/query, chama o service e monta a resposta padronizada. Sem lógica de negócio.
- **Service:** contém as regras de negócio e acesso a dados (Prisma). Nunca manipula `req`/`res` diretamente.
- **Schemas (Zod):** contrato de entrada/saída; única porta de validação do módulo.
- **Types:** tipos derivados dos schemas e de domínio compartilhados pelo módulo.

### 1.2 Front Controller (concentrador de API)

As **API Routes do Nitro** atuam como *front controller*: são arquivos finos em `src/frontend/server/api/**` que validam o payload com o schema e delegam ao controller do módulo.

### 1.3 Repository (via Prisma)

O **Prisma Client** é o padrão de acesso a dados. Regras de domínio vivem no service; consultas ficam isoladas em funções do service (sem SQL espalhado). Um arquivo compartilhado `utils/prisma.ts` exporta um **singleton** do client (evita múltiplas conexões em dev).

### 1.4 Singleton (Prisma Client)

O Prisma Client é instanciado uma única vez e reutilizado em todo o server (previne exaustão de conexões e conexões desnecessárias em SSR/dev).

## 2. Padrões de Design (GoF aplicados)

| Padrão | Uso | Exemplo |
|--------|-----|---------|
| **Factory** | Criação tipada de instâncias de validação | `schemas.ts` exportando `createSchema()` com contexto (ex.: validar duplicidade) |
| **Adapter** | Isolamento de APIs do navegador | `composables/useClipboard.ts` abstrai `navigator.clipboard` com fallback; `useRandomValue` abstrai Web Crypto |
| **Strategy** | Comportamento alternável de importação | Política de duplicados na importação `.env` (ignorar/sobrescrever) parametrizável |
| **Observer** | Reatividade de estado | Pinia `storeToRefs` — UI reage a mudanças de `items`, `loading`, `error` |
| **Template Method** | Fluxo padronizado das API routes | helper `defineHandler(parseSchema, controllerFn)` uniformiza validação→controller→resposta |
| **DTO** | Contrato de transferência entre camadas | tipos `CreateConjuntoInput`, `ConjuntoDTO` etc. (sem expor campos internos) |
| **Error mapping** | Tradução de erros de domínio para HTTP | `AppError` com `statusCode`/`code` mapeado para `400/404/409/500` |

## 3. Padrões de Backend

### 3.1 Validação antes do controller (obrigatório — RNF3)

- Toda API route **deve** validar entrada com o schema Zod do módulo antes de tocar o controller.
- Erros de validação retornam `400` com mensagem clara (critérios de aceitação).

### 3.2 Respostas padronizadas

```ts
// sempre
{ success: true, data: T }
{ success: false, error: { code: string, message: string } }
```

- `201` criação, `200` leitura/edição, `204` ou `200` exclusão.
- `400` validação, `404` não encontrado, `409` conflito (duplicidade), `500` inesperado.
- Helper compartilhado `utils/response.ts` (`ok`, `fail`) para consistência total.

### 3.3 Tratamento de erros

- Erros de domínio lançados como `AppError` (com `statusCode` + `code`); middleware/`errorHandler` Nitro converte em resposta JSON padronizada.
- Erros de Prisma (`P2002` unique) mapeados para `409` com mensagem amigável de duplicidade.
- **Nunca logar o valor das chaves** em mensagens de erro (ADR-004).

### 3.4 Transações

- Operações multi-etapa (ex.: excluir conjunto em cascata) usam **transações Prisma** (`prisma.$transaction`) para atomicidade.
- Importação `.env` em massa: **transação única** se política for "tudo ou nada" OU transação por lote com resumo (decisão de implementação; padrão recomendado: lote com resumo `{ importadas, ignoradas, invalidas }`).

### 3.5 Paginação e ordenação

- Listagens ordenadas por nome (determinístico).
- Busca (US-11) com `LIKE` + `contains`, case-insensitive, `trim` do termo, com **debounce 300ms no frontend**.
- Para conjuntos grandes, paginação `offset/limit` (com `total`) — habilidade já prevista na resposta.

## 4. Padrões de Frontend

### 4.1 Composição (Composables)

- Lógica reutilizável em **composables** (`useClipboard`, `useToast`, `useRandomValue`, `useApi`).
- `useApi` centraliza `$fetch` com interceptors para erros padronizados e rejeições tipadas.

### 4.2 Estado central (Pinia)

- **2 stores:** `conjuntos` e `chaves`.
- Estado: `items`, `loading`, `error`, `selectedId`, `searchTerm`, `pagination`.
- Actions chamam `useApi` e atualizam estado; componentes **nunca** fazem fetch direto.
- Getters para derivação (ex.: `countPorConjunto`, `chavesFiltradas`).

### 4.3 Componentes atômicos (Design System)

- Componentes em `app/components/` seguindo o design system (UX): `UiButton`, `UiInput`, `UiModal`, `UiToast`, `UiCard`, `UiSkeleton`, `UiEmptyState`, `UiSearchInput`.
- `UiButton` com variantes `primary|secondary|danger|ghost|icon` e estados `loading|disabled|success` (design-system.md §4.1).
- Ações por linha: `KeyRow.vue` com copiar/revelar/editar/excluir.
- **Cada componente** com `aria-label`, alvo de toque ≥ 44×44, foco visível (WCAG AA).

### 4.4 Máscara de valores (RF9/US-14)

- Por padrão valores exibidos como `••••••••`; toggle independente por linha; valor vazio exibe "(sem valor)".
- Reveal reseta ao sair da página (critério US-14).

### 4.5 Feedback (design-system §4.6)

- **Loading:** skeleton para listas, spinner em botões.
- **Sucesso:** toast (ex.: "Copiado!", "Conjunto criado").
- **Erro:** toast + validação inline + botão "tentar novamente".
- **Vazio:** ícone + título + CTA ("Nenhum conjunto", "Nenhuma chave", "Busca sem resultados").

## 5. Padrões de Banco (Prisma/SQLite)

### 5.1 IDs

- `String @id @default(cuid())` — IDs de cadeia, adequados para URLs e sem exposição incremental.

### 5.2 Unicidade case-insensitive (RF10)

- SQLite é **case-sensitive** por padrão em constraints UNIQUE. Para garantir "sem duplicidade case-insensitive" (US-01/US-05):
  - Coluna auxiliar `nomeNormalizado` (lowercase/trim) com UNIQUE composto (`[conjuntoId, nomeNormalizado]` para chaves; `nomeNormalizado` para conjuntos).
  - Garantido na camada de banco **e** reforçado no service (checagem + erro `409`).

### 5.3 Timestamps

- `createdAt DateTime @default(now())` e `updatedAt DateTime @updatedAt` em todas as entidades.

### 5.4 Migrações versionadas

- `prisma migrate dev` em desenvolvimento; `prisma migrate deploy` em produção (com DevOps).

## 6. Padrão de Nomenclatura (resumo)

Ver detalhes em `development-guidelines.md` §3. Resumo:

- Módulos/Pastas: `kebab-case` (`modules/conjuntos/`, `modules/chaves/`).
- Arquivos TS: `kebab-case` (`chaves.service.ts` — prefixo por camada).
- Componentes Vue: `PascalCase` (`KeyRow.vue`, `UiButton.vue`).
- Stores/composables: `useXxx.ts` + função `useXxx()`.
- API routes: `kebab-case` com `index.method.ts` (`conjuntos/index.get.ts`).
- Constantes/Tipos: `UPPER_SNAKE` para constantes, `PascalCase` para tipos/classes.
