# Arquitetura do Sistema — Gerenciamento de Chaves

**Agente:** Arquiteto de Software
**Data:** 2026-08-13
**Status:** Aprovado para implementação
**Base:** `requirements.md`, `user-stories.md`, `backlog.md`, `acceptance-criteria.md` (Product Owner) e `design-system.md` (UX)

---

## 1. Visão Geral da Arquitetura

Sistema **monolítico full-stack** sobre **Nuxt 4**, com:

- **Frontend SSR/SPA** (páginas, componentes, Pinia, Tailwind CSS) em `src/frontend/app`.
- **Backend** via **Nitro Server Routes (API Routes do Nuxt)** em `src/frontend/server`, organizado em **módulos** com `controller` / `service` / `schemas` / `types`.
- **Persistência** via **Prisma ORM + SQLite** (single-file database, zero infraestrutura).

O padrão de dados entre frontend e backend é **JSON** (API REST própria do Nitro). Não há dependência externa de terceiros, microserviços ou infraestrutura em nuvem no MVP (R2).

```mermaid
flowchart TB
    subgraph Browser["Navegador"]
        UI["UI (Tailwind + componentes Vue)"]
        PINIA["Pinia Stores<br/>(conjuntos / chaves)"]
        COMPS["Composables<br/>clipboard, toasts, random"]
    end

    subgraph Nuxt["Nuxt 4 (Nitro)"]
        SSR["SSR / Renderização"]
        subgraph Server["src/frontend/server — API Routes"]
            ROUTES["API Routes<br/>(/api/conjuntos, /api/chaves, .env)"]
            SCHEMAS["Validação com Schemas (Zod)"]
            MODULES["Módulos<br/>controller → service"]
            PRISMA["Prisma Client"]
        end
    end

    DB[("SQLite<br/>prisma/dev.db")]

    UI <--> PINIA
    PINIA <--> ROUTES
    ROUTES --> SCHEMAS --> MODULES --> PRISMA --> DB
    SSR --> PINIA
```

## 2. Componentes Principais

| Componente | Responsabilidade | Localização |
|------------|------------------|-------------|
| **Frontend (app)** | Páginas, componentes de UI, estado global e integração com a API | `src/frontend/app/` |
| **Pinia Stores** | Cache de conjuntos/chaves, estados de loading/erro/vazio | `src/frontend/app/stores/` |
| **Composables** | `useClipboard`, `useToast`, `useRandomValue`, `useEnvImport/Export` | `src/frontend/app/composables/` |
| **API Routes** | Endpoints REST; recebem requisições, validam com schemas e delegam ao controller | `src/frontend/server/api/` |
| **Módulos Backend** | Lógica de negócio (`service`) e entrada HTTP (`controller`) por domínio | `src/frontend/server/modules/` |
| **Schemas de Validação** | Contratos de entrada/saída de cada operação | `src/frontend/server/modules/*/schemas.ts` |
| **Prisma Client** | Persistência e consultas tipadas | `src/frontend/server/utils/` (singleton) |
| **SQLite** | Banco de dados do MVP (arquivo `prisma/dev.db`) | `prisma/` |

## 3. Fluxo de Dados

### 3.1 Fluxo de escrita (ex.: criar chave — US-05)

```mermaid
sequenceDiagram
    participant U as Usuário
    participant V as Página (conjunto)
    participant S as Pinia Store
    participant R as API Route (POST /api/conjuntos/:id/chaves)
    participant Z as Schemas (Zod)
    participant C as ChavesController
    participant SV as ChavesService
    participant P as Prisma
    participant D as SQLite

    U->>V: preenche nome/valor e salva
    V->>S: dispatch criarChave(payload)
    S->>R: fetch POST (body JSON)
    R->>Z: parse(body) — valida nome, tamanho, formato
    Z-->>R: dados validados ou erro 400
    R->>C: criar(req)
    C->>SV: criarChave(dados)
    SV->>P: verifica duplicidade (case-insensitive) e cria
    P->>D: INSERT
    D-->>P: registro
    P-->>SV: chave criada
    SV-->>C: chave (sem expor em logs)
    C-->>R: resposta padronizada (201)
    R-->>S: { success: true, data }
    S-->>V: atualiza lista + toast de sucesso
```

### 3.2 Fluxo de leitura (ex.: listar chaves com busca — US-06/US-11)

```
GET /api/conjuntos/:id/chaves?q=<termo>
    → valida query (Zod)
    → ChavesController.listar
    → ChavesService.listarPorConjunto(id, { termo, paginação })
    → Prisma findMany (nome contains, case-insensitive, ordenado)
    → resposta { success: true, data: { items, total } }
```

### 3.3 Fluxo de exportação .env (US-13)

```
GET /api/conjuntos/:id/exportar
    → valida params (Zod)
    → ConjuntosService.exportar
    → busca chaves ordenadas por nome
    → monta texto NOME=valor com escape (ADR-005)
    → Content-Type: text/plain · Content-Disposition: attachment; filename="<conjunto>.env"
```

### 3.4 Fluxo de importação .env (US-12)

```
POST /api/conjuntos/:id/importar  (multipart/form-data — file)
    → valida arquivo (Zod, tipo .env/texto, tamanho máx.)
    → DotenvParser.ler(texto) → { chaves[], invalidas[] }
    → ChavesService.importar (ignora duplicados por padrão)
    → resposta { success: true, data: { importadas, ignoradas, invalidas } }
```

## 4. Integrações Externas

| Integração | Tipo | Uso | Observação |
|------------|------|-----|------------|
| **Clipboard API** (`navigator.clipboard`) | Navegador (nativa) | Copiar valor (US-09) | Fallback via `document.execCommand('copy')` |
| **Web Crypto API** (`crypto.getRandomValues`) | Navegador (nativa) | Gerar valor aleatório (US-10) | Sem round-trip ao backend; CSPRNG |
| **File/Blob download** | Navegador (nativa) | Exportar `.env` (US-13) | `URL.createObjectURL` |
| **SQLite** | Local (Arquivo) | Persistência | Provedor default do Prisma no MVP (P1) |

Não há integrações com serviços externos de terceiros no MVP (R2, R3).

## 5. Visão de Implantação (Deployment)

```mermaid
flowchart LR
    DEV["Desenvolvedor<br/>npm run dev"] --> NUXT["Nuxt 4 (Nitro)"]
    NUXT --> STATIC["Build (.output)<br/>SSR ou static"]
    STATIC --> HOST["Host Node.js<br/>(Vercel/Node/Nitro)"]
    NUXT --> DB2[("SQLite<br/>dev.db")]

    BUILD["CI/CD (DevOps)<br/>build + lint + test"] --> STATIC
```

- **Desenvolvimento:** `nuxt dev` (HMR) com SQLite local.
- **Produção:** build Nitro (`nuxt build`) servido em qualquer host Node (Vercel, Railway, VPS). SQLite acompanha o deploy ou usa volume persistente (decisão do DevOps).

## 6. Modelo de Dados (conceitual)

```mermaid
erDiagram
    CONJUNTO ||--o{ CHAVE : "contém"
    CONJUNTO {
        string id PK
        string nome
        string nomeNormalizado "unique (case-insensitive)"
        datetime createdAt
        datetime updatedAt
    }
    CHAVE {
        string id PK
        string conjuntoId FK
        string nome
        string nomeNormalizado "unique no conjunto"
        string valor
        datetime createdAt
        datetime updatedAt
    }
```

Detalhes técnicos completos do schema em `adr-001-database-provider-sqlite.md`.

## 7. Contratos de API (resumo)

| Método | Rota | Operação | US |
|--------|------|----------|----|
| GET | `/api/conjuntos` | Listar conjuntos (com contagem de chaves) | US-02 |
| POST | `/api/conjuntos` | Criar conjunto | US-01 |
| PATCH | `/api/conjuntos/:id` | Editar conjunto | US-03 |
| DELETE | `/api/conjuntos/:id` | Excluir conjunto (cascata) | US-04 |
| GET | `/api/conjuntos/:id/chaves?q=` | Listar chaves (com busca opcional) | US-06, US-11 |
| POST | `/api/conjuntos/:id/chaves` | Criar chave | US-05 |
| PATCH | `/api/conjuntos/:id/chaves/:chaveId` | Editar chave | US-07 |
| DELETE | `/api/conjuntos/:id/chaves/:chaveId` | Excluir chave | US-08 |
| GET | `/api/conjuntos/:id/exportar` | Exportar `.env` | US-13 |
| POST | `/api/conjuntos/:id/importar` | Importar `.env` | US-12 |
| GET | `/api/chaves?q=` | Busca global por nome | US-11 |

**Padrão de resposta:**

```json
// Sucesso
{ "success": true, "data": { ... } }

// Erro
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Conjunto não encontrado." } }
```

## 8. Segurança e Sensibilidade (RNF6)

- **Nunca logar valores** de chave em claro (controllers/services/routes).
- Valores mascarados por padrão na UI; reveal individual (US-14).
- Validação obrigatória no backend via schemas (nunca confiar só no frontend).
- Exportação `.env` com escape correto; importação com resumo e política de duplicados.
- Sem autenticação no MVP (R1) — ver `adr-007-no-auth-mvp.md`.

## 9. Documentos Relacionados

| Documento | Conteúdo |
|-----------|----------|
| `tech-stack.md` | Stack tecnológica e justificativas |
| `design-patterns.md` | Padrões de design e arquiteturais adotados |
| `development-guidelines.md` | Estrutura de código, convenções e boas práticas |
| `adr-001-database-provider-sqlite.md` | Provedor de banco e schema Prisma |
| `adr-002-backend-module-structure.md` | Estrutura controller/service/schemas/types |
| `adr-003-schema-validation-zod.md` | Validação de dados nas API routes |
| `adr-004-secret-handling-and-masking.md` | Tratamento de valores sensíveis |
| `adr-005-dotenv-parser.md` | Parser de `.env` (import/export) |
| `adr-006-random-value-generation-web-crypto.md` | Geração de valores aleatórios |
| `adr-007-no-auth-mvp.md` | Ausência de autenticação no MVP |
