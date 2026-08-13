# ADR-002 — Estrutura de Módulos Backend (controller/service/schemas/types)

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O Product Owner impôs (RNF3) que o código backend viva em `./src/frontend/server`, organizado em **módulos**, cada um com `controller`, `service`, `schemas` e `types`, e que as API routes validem com os schemas antes de executar o controller. É necessário um padrão único para toda a equipe (mitigação R3 do backlog).

**Decisão:** Adotar a estrutura de módulo de 4 camadas e **API routes como front controller**:

```
src/frontend/server/
├── api/                          # rotas Nitro (finas)
├── modules/<modulo>/
│   ├── controller.ts             # orquestração HTTP
│   ├── service.ts                # regras de negócio + Prisma
│   ├── schemas.ts                # contratos Zod (entrada/saída)
│   └── types.ts                  # tipos de domínio e DTOs
└── utils/
    ├── prisma.ts                 # singleton Prisma
    ├── response.ts               # ok()/fail() padronizados
    ├── errors.ts                 # AppError + mapeamento
    └── handler.ts                # defineHandler (valida→controller)
```

**Regras por camada:**
- **API route:** lê `body/params/query`, valida com o schema do módulo e chama o controller. Sem lógica.
- **controller:** orquestra (traduz HTTP → service → resposta). Sem acesso a Prisma.
- **service:** regras de negócio + persistência (Prisma). Nunca toca em `req`/`res`.
- **schemas:** única porta de validação; erros → `400`.
- **types:** inferidos dos schemas (Zod) + DTOs de domínio.

**Módulos previstos:** `conjuntos`, `chaves`, `dotenv-parser` (compartilhado para import/export `.env`).

**Consequências:**
- **Positivas:** responsabilidade única (RNF7), testabilidade de services/parsers, consistência entre rotas (mesmo fluxo valida→controller→service), facilita code review.
- **Negativas:** mais arquivos por feature (menor para CRUDs simples — aceito em prol do padrão obrigatório RNF3).
- **Reversão:** refatorar rotas para lógica direta, mas contraria RNF3.
