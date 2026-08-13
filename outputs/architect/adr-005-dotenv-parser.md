# ADR-005 — Parser de `.env` (importação e exportação)

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O produto precisa importar (US-12/F5) e exportar (US-13/F6) chaves no formato `NOME=valor` (RF6/RF7). Os critérios de aceitação exigem: ignorar comentários (`#`) e linhas vazias, tratar linhas malformadas (listá-las como "não importadas"), decidir política de duplicados, escapar caracteres especiais/quebras de linha na exportação e sanitizar nomes de arquivo (US-12/US-13). Não há dependência de terceiros para isso.

**Decisão:** Implementar **parser próprio dedicado** no módulo `dotenv-parser` (duas funções puras e testáveis), sem biblioteca externa:

```
src/frontend/server/modules/dotenv-parser/
├── parser.ts        # parse(texto) -> { chaves, invalidas }
│                    # serialize(chaves) -> string .env
├── parser.test.ts
└── types.ts         # DotenvEntry, ParseResult, EnvImportPolicy
```

**Regras de parsing (parse):**
- Linha `NOME=valor` válida → entrada (nome trimado; valor preservado após o primeiro `=`).
- Comentários `#` e linhas em branco → ignorados (R6).
- Linha malformada (sem `=`, nome inválido) → registrada como **não importada** no resumo.
- Suporte a aspas simples/duplas e `export NOME=valor` (comum em `.env` reais).
- Decodificação de `\n`, `\r`, `\t` e `\uXXXX` quando valor entre aspas (escape padrão dotenv).

**Regras de serialização (serialize):**
- Ordenação por nome (determinístico — US-13).
- Escapar `#`, `"`, `\` e quebras de linha em valores com aspas duplas.
- Nome de arquivo: `sanitizar(nomeConjunto) + ".env"` (sem caracteres inválidos de filesystem).

**Política de duplicados na importação (US-12):**
- Padrão: **ignorar duplicados** (primeiro vence), informando no resumo `{ importadas, ignoradas, invalidas }`.
- Estratégia parametrizável (`EnviImportPolicy = 'ignore' | 'overwrite'`) via Strategy (design-patterns §2).

**Consequências:**
- **Positivas:** comportamento previsível e testável (Vitest), sem dependências, resumo rico para a UI, atende critérios de casos extremos (encoding, vazio, malformado).
- **Negativas:** esforço de manutenção do parser (mitigado por testes unitários abrangentes).
- **Reversão:** adotar lib (`dotenv`/`dotenv-parse-variables`) caso o formato evolua; manter a interface `parse/serialize` isolada.
