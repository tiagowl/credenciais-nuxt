# Stack Tecnológica — Sistema de Gerenciamento de Chaves

**Agente:** Arquiteto de Software
**Data:** 2026-08-13
**Status:** Aprovado para implementação
**Restrições de entrada:** RNF1, RNF2, RNF3, P1, P2, P3 (Product Owner)

---

## 1. Stack Definida

| Camada | Tecnologia | Versão alvo | Obrigatória (PO) | Decisão do Arquiteto |
|--------|-----------|-------------|:----------------:|----------------------|
| Framework Web | **Nuxt 4** | 4.x | RNF1 | — |
| Estado (Frontend) | **Pinia** | 2.x+ | RNF1/P2 | — |
| Estilo | **Tailwind CSS** | 4.x | RNF1/P3 | — |
| ORM | **Prisma** | 6.x | RNF2/P1 | — |
| Banco de dados | **SQLite** | 3.x | P1 (escolha) | Confirmado para MVP (ADR-001) |
| Validação de schemas | **Zod** | 3.x | RNF3 ("schemas") | Escolhido (ADR-003) |
| Linguagem | **TypeScript** | 5.x | Nuxt | — |

## 2. Justificativa por Critério

### 2.1 Performance (RNF5)

- **Nuxt 4 + Nitro:** API routes com servidor embutido, sem custo de bootstrap externo; respostas JSON leves para operações CRUD simples.
- **SQLite:** banco local de arquivo único; leituras no MVP são instantâneas e livres de latência de rede.
- **Pinia:** cache de conjuntos/chaves evita refetch desnecessário entre navegações.
- **Busca:** índice B-tree nativo do SQLite com `LIKE`/`contains` (case-insensitive via `PRAGMA case_sensitive_like = OFF`); volume esperado (centenas de chaves) não exige full-text search.

### 2.2 Escalabilidade

- Arquitetura monolítica (R2) escalável verticalmente e **facilmente migrável** para Postgres (basta trocar provider do Prisma e dados — sem mudança de código de módulos).
- Nitro é portável (Node, Vercel, Netlify, edge) — o backend não fica preso a um host.
- Sem necessidade de filas, cache distribuído ou scale-out no MVP (sem multiusuário, R3).

### 2.3 Segurança (RNF6)

- **Zod** valida tudo no backend (schemas) — rejeita payloads malformados antes do controller (RNF3).
- **Prisma** usa **queries parametrizadas** — imune a SQL Injection por padrão.
- **Web Crypto API** (`crypto.getRandomValues`) para geração de valores — CSPRNG, sem libs externas (US-10).
- **Tratamento de sensíveis:** valores nunca logados; máscara padrão na UI (ADR-004).

### 2.4 Manutenibilidade (RNF7)

- **TypeScript estrito em todo o stack** — contratos tipados de ponta a ponta (compartilhamento de `types` entre módulos e API).
- **Estrutura modular** `controller/service/schemas/types` com responsabilidade única (ADR-002).
- **Prisma** gera client tipado; mudanças de schema versionadas em migrations.
- **Zod** define contratos declarativos, testáveis e reutilizáveis nos dois lados (inferência de tipos).

### 2.5 Equipe disponível

- Nuxt 4 + Pinia + Tailwind + Prisma é a stack já adotada pelo time (RNF1/RNF2) — curva de aprendizado nula.
- Todas as libs são open-source, maduras e com comunidade ativa; zero custo de licenciamento.
- Componentes de UI construídos em Tailwind (P3) evita dependência de biblioteca de terceiros (mitiga lock-in e peso de bundle).

## 3. Alternativas Avaliadas (e por que foram preteridas)

| Alternativa | Consideração | Decisão |
|-------------|--------------|---------|
| **Postgres + Prisma** | Maior robustez multiusuário, mas exige infraestrutura | Adiado; SQLite no MVP (P1). Migração facilitada pelo Prisma |
| **Vite + React** | Diferente da stack definida pelo PO (RNF1) | Rejeitado |
| **Express/Fastify separado** | Backend separado viola R2 (monolítico via API Routes) | Rejeitado |
| **Joi / Yup / Valibot** | Alternativas a Zod | Zod escolhido por adoção, tipos inferidos e integração com TypeScript |
| **uuid (geração de IDs)** | Dependência extra | Prisma `cuid()` nativo é suficiente |
| **Biblioteca de componentes (shadcn/Naive UI)** | Viola P3 (sem biblioteca externa de componentes) | Rejeitado — componentes próprios com Tailwind |
| **bcrypt / criptografia de valores** | Fora de escopo (R4: decisão do arquiteto) | Não criptografar em repouso no MVP (ver `adr-004` — proteção é lógica: máscara + não-log) |

## 4. Versões e Gerenciamento de Dependências

- **Node.js ≥ 20.x** (requisito do Nuxt 4).
- **pnpm** como gerenciador de pacotes (determinístico, rápido, menor espaço) — ou npm se for o padrão do time.
- Prisma CLI como **devDependency**; client como dependency.
- Pinia via **@pinia/nuxt** (module oficial).

## 5. Infraestrutura / Tooling de Suporte

| Ferramenta | Uso |
|------------|-----|
| **ESLint + Prettier** | Padrão de código e formatação automática (config padrão do Nuxt) |
| **vue-tsc** | Type-check do frontend (script `typecheck`) |
| **Prisma Studio** | Inspeção visual do banco em desenvolvimento |
| **Vitest** | Testes unitários de services/parser `.env` (definido com o Tester) |
| **Nitro Dev Server** | API routes com HMR em desenvolvimento |

## 6. Endpoints de Build/Execução

```jsonc
// package.json (scripts)
{
  "dev": "nuxt dev",                 // desenvolvimento com HMR
  "build": "nuxt build",             // build de produção (Nitro)
  "typecheck": "nuxt typecheck",     // validação de tipos
  "db:migrate": "prisma migrate dev",
  "db:generate": "prisma generate"
}
```

## 7. Riscos e Mitigações da Stack

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| SQLite em produção com concorrência de escrita | Baixo (uso pessoal) | WAL mode + busy_timeout no `datasource`; documentar limite |
| Bundle do frontend crescendo | Médio | Importar componentes sob demanda (Vue `defineAsyncComponent`); Tailwind purga CSS automaticamente |
| Mudança futura de banco | Baixo | Prisma isola o provider; tipos/schemas permanecem |
| Zod versão conflitante com Nuxt | Baixo | Usar versão estável (3.x) e atualizar via Nuxt modules |
