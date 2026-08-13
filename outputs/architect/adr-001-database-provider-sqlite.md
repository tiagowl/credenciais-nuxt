# ADR-001 — Provedor de Banco de Dados (SQLite + Prisma)

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O Product Owner definiu que o banco é gerenciado pelo Prisma ORM (RNF2/P1) e deixou o provedor para decisão do Arquiteto. O produto é de uso pessoal/interno (R1/R3), sem multiusuário e com volume pequeno (centenas de chaves).

**Decisão:** Usar **SQLite** como banco de dados no MVP, com Prisma ORM e migrations versionadas.

**Detalhes de implementação:**
- `datasource db { provider = "sqlite"; url = env("DATABASE_URL") }` (default `file:./dev.db`).
- WAL mode + `busy_timeout` para robustez em escrita local.

**Modelo de dados (Prisma):**

```prisma
model Conjunto {
  id              String   @id @default(cuid())
  nome            String
  nomeNormalizado String   @unique
  chaves          Chave[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}

model Chave {
  id              String   @id @default(cuid())
  conjuntoId      String
  nome            String
  nomeNormalizado String
  valor           String   @default("")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  conjunto Conjunto @relation(fields: [conjuntoId], references: [id], onDelete: Cascade)

  @@unique([conjuntoId, nomeNormalizado])
  @@index([conjuntoId])
}
```

- `nomeNormalizado` (trim + lowercase) garante **unicidade case-insensitive** (RF10/US-01/US-05) — SQLite é case-sensitive por padrão em UNIQUE.
- `onDelete: Cascade` implementa exclusão em cascata do conjunto (US-04).
- `@@index([conjuntoId])` otimiza listagens/busca de chaves do conjunto.

**Consequências:**
- **Positivas:** zero infraestrutura, setup imediato, backup = copiar arquivo, migração futura para Postgres simples (troca de provider + dados).
- **Negativas/limitações:** concorrência de escrita limitada (aceitável em uso pessoal); sem funcionalidades avançadas de banco (full-text, etc.).
- **Reversão:** troca do provider para Postgres no Prisma (ver `tech-stack.md` §2.2).
