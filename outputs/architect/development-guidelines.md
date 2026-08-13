# Guia de Desenvolvimento — Sistema de Gerenciamento de Chaves

**Agente:** Arquiteto de Software
**Data:** 2026-08-13
**Status:** Aprovado para implementação
**Público:** Frontend Dev, Backend Dev, Fullstack Dev

---

## 1. Estrutura do Projeto

```
credenciais-nuxt/
├── nuxt.config.ts              # srcDir: './src/frontend', modules: pinia/tailwind
├── prisma/
│   ├── schema.prisma           # modelo de dados (conjunto + chave)
│   └── dev.db                  # SQLite (gerado)
├── src/
│   └── frontend/
│       ├── app/                # FRONTEND
│       │   ├── app.vue
│       │   ├── pages/
│       │   │   ├── index.vue               # listagem de conjuntos (US-02)
│       │   │   └── conjuntos/[id].vue      # chaves do conjunto + busca (US-06/11)
│       │   ├── components/
│       │   │   ├── UiButton.vue
│       │   │   ├── UiInput.vue
│       │   │   ├── UiModal.vue
│       │   │   ├── UiToast.vue
│       │   │   ├── UiCard.vue
│       │   │   ├── UiSkeleton.vue
│       │   │   ├── UiEmptyState.vue
│       │   │   ├── ConjuntoFormModal.vue
│       │   │   ├── ChaveFormModal.vue      # com campo valor mascarado + gerador
│       │   │   ├── KeyRow.vue              # linha da tabela (copiar/revelar/editar/excluir)
│       │   │   ├── ConfirmDialog.vue
│       │   │   ├── EnvImportModal.vue
│       │   │   └── SearchInput.vue
│       │   ├── stores/
│       │   │   ├── conjuntos.ts
│       │   │   └── chaves.ts
│       │   ├── composables/
│       │   │   ├── useApi.ts               # wrapper de $fetch + erros padronizados
│       │   │   ├── useClipboard.ts         # navigator.clipboard + fallback
│       │   │   ├── useToast.ts
│       │   │   └── useRandomValue.ts       # Web Crypto (US-10)
│       │   ├── utils/
│       │   │   ├── format.ts               # máscara de valores, formatação
│       │   │   └── mask.ts
│       │   └── assets/css/main.css         # tokens Tailwind (design system UX/UI)
│       └── server/                         # BACKEND (Nitro)
│           ├── api/
│           │   ├── conjuntos/
│           │   │   ├── index.get.ts        # US-02
│           │   │   ├── index.post.ts       # US-01
│           │   │   ├── [id].get.ts         # detalhe (contagem)
│           │   │   ├── [id].patch.ts       # US-03
│           │   │   ├── [id].delete.ts      # US-04
│           │   │   ├── [id]/chaves/
│           │   │   │   ├── index.get.ts    # US-06/11
│           │   │   │   └── index.post.ts   # US-05
│           │   │   ├── [id]/chaves/[chaveId].patch.ts   # US-07
│           │   │   ├── [id]/chaves/[chaveId].delete.ts  # US-08
│           │   │   ├── [id]/exportar.ts    # US-13
│           │   │   └── [id]/importar.ts    # US-12
│           │   └── chaves/index.get.ts     # busca global (US-11)
│           ├── modules/
│           │   ├── conjuntos/
│           │   │   ├── controller.ts
│           │   │   ├── service.ts
│           │   │   ├── schemas.ts
│           │   │   └── types.ts
│           │   ├── chaves/
│           │   │   ├── controller.ts
│           │   │   ├── service.ts
│           │   │   ├── schemas.ts
│           │   │   └── types.ts
│           │   └── dotenv-parser/
│           │       ├── parser.ts           # parse/format .env (ADR-005)
│           │       └── parser.test.ts
│           └── utils/
│               ├── prisma.ts               # singleton do Prisma Client
│               ├── response.ts             # ok() / fail() padronizados
│               ├── errors.ts               # AppError + mapeamento HTTP
│               └── handler.ts              # defineHandler (Template Method)
└── outputs/
    └── architect/                          # este conjunto de documentos
```

## 2. Estrutura de um Módulo Backend (obrigatória — RNF3)

Cada módulo em `src/frontend/server/modules/<modulo>/` contém exatamente 4 arquivos:

| Arquivo | Responsabilidade | Não deve fazer |
|---------|------------------|----------------|
| `schemas.ts` | Contratos Zod de entrada/saída + inferência de tipos | Regras de negócio com I/O |
| `types.ts` | Tipos de domínio e DTOs | Lógica |
| `controller.ts` | Orquestração HTTP (parse → service → resposta) | Acesso a Prisma |
| `service.ts` | Regras de negócio e acesso a dados (Prisma) | Manipular `req`/`res` |

### Exemplo de fluxo completo — `POST /api/conjuntos/:id/chaves`

```ts
// 1) API route (fina)
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  return handler({
    event,
    schema: chavesSchemas.criarInput,           // valida ANTES do controller
    handler: (parsed) => chavesController.criar(parsed, getRouterParam(event, 'id'))
  })
})
```

```ts
// 2) controller.ts — só orquestra
export async function criar(parsed: CriarChaveInput, conjuntoId: string) {
  const chave = await chavesService.criar(parsed, conjuntoId)
  return ok(chave, 201)
}
```

```ts
// 3) service.ts — regras + dados
export async function criar(input: CriarChaveInput, conjuntoId: string) {
  const conjunto = await prisma.conjunto.findUnique({ where: { id: conjuntoId } })
  if (!conjunto) throw new AppError('NOT_FOUND', 'Conjunto não encontrado.', 404)

  const nomeNormalizado = normalizar(input.nome)
  const existente = await prisma.chave.findFirst({
    where: { conjuntoId, nomeNormalizado }
  })
  if (existente) throw new AppError('DUPLICATED_KEY', 'Já existe uma chave com esse nome neste conjunto.', 409)

  return prisma.chave.create({
    data: { conjuntoId, nome: input.nome, nomeNormalizado, valor: input.valor ?? '' }
  })
}
```

## 3. Convenções de Nomenclatura

| Item | Regra | Exemplo |
|------|-------|---------|
| Pastas/arquivos TS | `kebab-case` | `modules/chaves/`, `use-api.ts` |
| Arquivos de camada | `<nome>.<camada>.ts` | `chaves.service.ts`, `schemas.ts` |
| Componentes Vue | `PascalCase` | `KeyRow.vue`, `UiButton.vue` |
| Composables/Stores | `use<Nome>.ts` + função `use<Nome>()` | `useClipboard.ts` |
| API routes | `kebab-case` + `index.<method>.ts` | `conjuntos/[id]/chaves/index.post.ts` |
| Tipos/DTOs | `PascalCase` | `CriarChaveInput`, `ConjuntoDTO` |
| Constantes | `UPPER_SNAKE_CASE` | `MIN_CHAVE_NOME_LEN = 1` |
| Variáveis/funções | `camelCase` | `chavesService.criar(...)` |
| Modelos Prisma | `PascalCase` (entidade) | `Conjunto`, `Chave` |

## 4. Boas Práticas

### Backend
- **Sempre** validar com schemas antes do controller (RNF3). Nenhum dado "bruto" chega ao service.
- Respostas sempre pelo helper `ok()/fail()`; nunca montar JSON solto.
- Erros de domínio via `AppError`; mapear erros Prisma `P2002/P2025`.
- Operações de escrita sensíveis (criar/excluir conjunto com cascata) em transação Prisma.
- **Nunca logar valores** de chaves (`console.log` proibido para `valor`). Logar apenas nome/ids/códigos de erro.
- Nome normalizado: `trim()` + `toLowerCase()` antes de persistir/consultar unicidade.

### Frontend
- Fetch somente dentro de **Pinia stores/actions** (componentes não fazem fetch direto).
- Componentes de UI sem lógica de negócio (presentacionais); lógica em composables/stores.
- Máscara de valor aplicada no nível de exibição (`KeyRow.vue`), nunca mutando dados.
- `useToast` único; mensagens curtas e acionáveis ("Copiado!", "Não foi possível excluir.").
- Debounce de 300ms na busca; estados vazio/erro/loading sempre cobertos (design-system §8).
- Acessibilidade: `aria-label` em botões de ícone, focus visible, `aria-live` em toasts, alvos ≥ 44×44.

### Geral
- TypeScript estrito; `typecheck` (`nuxt typecheck`) deve passar antes de merge.
- Commits pequenos e descritivos; seguir conventional commits (se adotado pelo time).
- Testes: ao menos do **dotenv-parser**, **services** (duplicidade/cascata) e **schemas** — alinhar com o Tester.
- Migrations versionadas; nunca editar o banco à mão em produção.

## 5. Checklist por Tarefa (DoR → DoD — ver backlog.md)

Antes de iniciar:
- [ ] US redigida, critérios de aceitação definidos, dependências mapeadas.
- [ ] Schemas de validação definidos para a operação.

Antes de concluir (DoD):
- [ ] Backend valida dados com schemas e executa controller nas API routes.
- [ ] Frontend integrado via Pinia, com estados de loading/erro/vazio.
- [ ] `typecheck` passa; linter sem erros.
- [ ] Critérios de aceitação validados (pelo Tester).

## 6. Referências Cruzadas

| Documento | Conteúdo |
|-----------|----------|
| `architecture-diagram.md` | Visão geral, fluxos e contratos de API |
| `tech-stack.md` | Stack e justificativas |
| `design-patterns.md` | Padrões de design e arquiteturais |
| `../ux/design-system.md` | Componentes, estados e acessibilidade (US-15) |
| `../ux/wireframes.md` / `../ux/prototypes.md` | Telas e fluxos |
| ADRs (001–007) | Decisões arquiteturais detalhadas |
