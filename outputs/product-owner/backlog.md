# Backlog Priorizado — Sistema de Gerenciamento de Chaves

**Agente:** Product Owner
**Data:** 2026-08-13
**Critérios de priorização:** Valor de negócio, Esforço de desenvolvimento, Dependências e Riscos.

**Escala de Esforço:** S (pequeno) < M (médio) < L (grande).
**Prioridade:** `Must` (MVP) / `Should` (pós-MVP imediato) / `Could` (diferencial) / `Won't` (fora do escopo desta versão).

---

## Backlog Ordenado (Running Order)

| # | US | Descrição resumida | Valor | Esforço | Dependência | Risco | Prioridade |
|---|----|--------------------|-------|---------|-------------|-------|------------|
| 1 | US-01 | Criar conjunto | Alta | M | Setup Nuxt/Prisma | Baixo | Must |
| 2 | US-05 | Criar chave no conjunto | Alta | M | US-01 | Baixo | Must |
| 3 | US-06 | Listar chaves do conjunto | Alta | M | US-05 | Baixo | Must |
| 4 | US-02 | Listar conjuntos | Alta | S | US-01 | Baixo | Must |
| 5 | US-07 | Editar chave | Alta | S | US-05 | Baixo | Must |
| 6 | US-08 | Excluir chave | Alta | S | US-05 | Baixo | Must |
| 7 | US-03 | Editar conjunto | Média | S | US-01 | Baixo | Must |
| 8 | US-04 | Excluir conjunto | Média | S | US-01, US-08 | Baixo | Must |
| 9 | US-09 | Copiar valor para clipboard | Alta | S | US-06 | Baixo | Must |
| 10 | US-14 | Valores mascarados com reveal | Alta | S | US-06 | Baixo | Must |
| 11 | US-15 | Interface elegante/profissional | Alta | L | Todas | Médio | Must |
| 12 | US-11 | Pesquisar chaves por nome | Alta | M | US-06 | Baixo | Should |
| 13 | US-10 | Gerar chave aleatória | Média | M | US-05 | Baixo | Should |
| 14 | US-13 | Exportar conjunto para `.env` | Alta | M | US-06 | Médio | Should |
| 15 | US-12 | Importar `.env` para conjunto | Alta | L | US-06, US-13 | Médio | Could |
| — | — | Autenticação/usuários | — | L | — | Alto | Won't (MVP) |
| — | — | Versionamento de valores | — | L | — | Médio | Won't (MVP) |
| — | — | Criptografia em repouso | — | L | — | Médio | Won't (MVP) |

---

## Justificativa de Priorização

### MVP (Must) — #1 a #11
- **Fundação obrigatória:** CRUD completo de conjuntos e chaves (US-01 a US-08) é a base de qualquer outro valor. Sem persistir/consultar dados, nenhuma feature de uso rápido funciona.
- **Valor no uso diário:** copiar para clipboard (US-09) e valores mascarados (US-14) são os recursos com maior frequência de uso e custo baixo — justificam-se logo no MVP.
- **Percepção de qualidade:** a interface profissional (US-15) é o que diferencia o produto para adoção contínua (OB5), mesmo sendo a maior do MVP em esforço.
- **Dependência estrutural:** todas dependem do setup da stack (Nuxt 4 + Pinia + Tailwind + Prisma e estrutura de módulos em `./src/frontend/server`).

### Pós-MVP (Should) — #12 a #14
- **US-11 (busca):** alto valor quando há muitos conjuntos/chaves; esforço moderado.
- **US-13 (exportar `.env`):** alto valor (OB3) e prepara o terreno para importação; começa por exportação por ser mais simples e determinística.
- **US-10 (gerar aleatório):** bom custo-benefício (OB4), sem dependências técnicas relevantes.

### Diferencial (Could) — #15
- **US-12 (importar `.env`):** alto valor (OB3) mas maior esforço (parser robusto + tratamento de duplicados/encoding), dependendo da exportação. Postergado para não atrasar o MVP.

### Won't (fora do MVP)
- Autenticação, versionamento e criptografia: escopo maior com requisitos de segurança que precisam de decisão do Arquiteto; sem dependências do usuário alvo principal (uso pessoal).

---

## Análise Riscos x Valor

| Feature | Valor | Esforço | Risco | Decisão |
|---------|-------|---------|-------|---------|
| CRUD Conjuntos (US-01..04) | Alta | S/M | Baixo | Entra no MVP |
| CRUD Chaves (US-05..08) | Alta | S/M | Baixo | Entra no MVP |
| Copiar valor (US-09) | Alta | S | Baixo | Entra no MVP |
| Máscara de valores (US-14) | Alta | S | Baixo | Entra no MVP |
| Pesquisa por nome (US-11) | Alta | M | Baixo | Pós-MVP (Should) |
| Gerar aleatório (US-10) | Média | M | Baixo | Pós-MVP (Should) |
| Exportar `.env` (US-13) | Alta | M | Médio | Pós-MVP (Should) |
| Importar `.env` (US-12) | Alta | L | Médio | Diferencial (Could) |

---

## Riscos e Mitigações

| # | Risco | Probabilidade | Impacto | Mitigação |
|---|-------|--------------|---------|-----------|
| R1 | Valores sensíveis expostos em logs/respostas | Média | Alto | Nunca logar valores; máscara padrão; validação por schemas no backend (RNF3/RNF6) |
| R2 | Formato `.env` com casos malformados (import/export) | Média | Médio | Parser dedicado, resumo de importação, escape na exportação (US-12/US-13) |
| R3 | Setup de módulos backend lento por estrutura nova | Média | Médio | Padrão único controller/service/schemas/types definido pelo Arquiteto antes do dev |
| R4 | Escopo de UI premium atrasar MVP | Média | Médio | Design system enxuto + componentes reutilizáveis em Tailwind desde o início |

---

## Plano de Entregas Sugerido

### Sprint 1 — Fundação e CRUD
Setup do projeto (Nuxt 4 + Pinia + Tailwind + Prisma), estrutura de módulos backend, US-01, US-02, US-05, US-06.

### Sprint 2 — Operações de chave e apresentação
US-07, US-08, US-03, US-04, US-09, US-14, US-15 (interface completa e polida).

### Sprint 3 — Produtividade (pós-MVP)
US-11 (busca), US-10 (geração), US-13 (exportar).

### Sprint 4 — Transporte de configurações (diferencial)
US-12 (importar `.env`).

---

## Definition of Ready (DoR) — para cada item entrar em desenvolvimento
- User story redigida no formato padrão.
- Critérios de aceitação definidos (ver `acceptance-criteria.md`).
- Dependências resolvidas ou mapeadas.
- Estimativa de esforço atribuída.
- Requisitos de validação/backend definidos (schemas).

## Definition of Done (DoD)
- Backend validando dados com schemas e executando controller nas API routes.
- Frontend integrado via Pinia, com estados de loading/erro/vazio.
- Critérios de aceitação validados (pelo Tester).
- Interface responsiva e acessível.
