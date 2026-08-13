# ADR-007 — Ausência de Autenticação no MVP

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O Product Owner declarou (R1) que **não há autenticação/autorização** no escopo atual (uso pessoal/interno) e que, se necessária, deve ser tratada como backlog futuro (Won't no backlog).

**Decisão:** **Não implementar autenticação no MVP.** O acesso é controlado pelo ambiente (host local/privado) e a proteção de valores é feita por máscara + não-log (ADR-004). APIs REST do Nitro permanecem acessíveis a quem puder alcançar o host.

**Condições de reversão / gatilhos para futuro:**
- Compartilhamento entre contas (R3) ou exposição pública do host.
- NPS/uso em contexto compartilhado ou corporativo.
- Acesso via rede não confiável (deploy em nuvem pública sem VPC).

**Quando for adotada (backlog), pré-requisitos recomendados:**
- Autenticação simples (ex.: senha/`sessão` via `h3` cookies ou token) sem framework adicional no MVP futuro.
- Criptografia em repouso dos valores (R4) revisada em conjunto.
- Autorização por conjunto (per-row) apenas se houver multiusuário real.

**Consequências:**
- **Positivas:** MVP mais simples e rápido; atende R1 sem over-engineering.
- **Negativas:** qualquer host alcançável na rede fica exposto (mitigação: rodar em `127.0.0.1`/host privado e documentar no DevOps).
- **Reversão:** incremento incremental — adicionar middleware de auth nas API routes sem alterar contratos de dados.
