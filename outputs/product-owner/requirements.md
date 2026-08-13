# Documentação de Requisitos — Sistema de Gerenciamento de Chaves

**Agente:** Product Owner
**Data:** 2026-08-13
**Status:** Aprovado para arquitetura

---

## 1. Visão Geral

Sistema **web** para gerenciamento de chaves (pares nome/valor), organizadas em **conjuntos**, com suporte a cópia rápida, geração aleatória, importação/exportação via arquivo `.env` e busca por nome. Destina-se a desenvolvedores e equipes técnicas que precisam armazenar, consultar e compartilhar credenciais de forma organizada.

## 2. Objetivos de Negócio

| # | Objetivo | Indicador de sucesso |
|---|----------|----------------------|
| OB1 | Centralizar credenciais em um único local de fácil consulta | 100% das chaves acessíveis em até 2 cliques |
| OB2 | Reduzir tempo gasto buscando/copiando chaves durante o desenvolvimento | Redução de ~50% no tempo de acesso a credenciais |
| OB3 | Facilitar o transporte de configurações entre ambientes (dev/stage/prod) via `.env` | Importar/exportar conjuntos completos em 1 ação |
| OB4 | Permitir criação rápida de credenciais seguras | Geração de chave aleatória com força configurável em 1 clique |
| OB5 | Manter o produto simples, elegante e profissional para uso contínuo | NPS ≥ 60 e adoção recorrente da equipe |

## 3. Usuários-Alvo (Personas)

### P1 — Desenvolvedor de Software (principal)
- **Descrição:** Dev frontend/backend que consome API keys, tokens e variáveis de ambiente diariamente.
- **Necessidades:** encontrar chave pelo nome, copiar valor rapidamente, organizar por projeto/conjunto.
- **Frustrações:** procurar em arquivos soltos, copiar valores manualmente, perder contexto de qual conjunto a chave pertence.

### P2 — Tech Lead / Líder Técnico
- **Descrição:** Responsável por configurar ambientes e onboards de novos devs.
- **Necessidades:** exportar conjuntos para `.env`, importar configurações de terceiros, padronizar nomes.
- **Frustrações:** retrabalho ao reproduzir configurações, inconsistência entre ambientes.

### P3 — DevOps / SRE (secundária)
- **Descrição:** Gerencia credenciais de infraestrutura e integrações.
- **Necessidades:** gerar valores fortes/aleatórios, manter conjuntos por ambiente/serviço.
- **Frustrações:** gerar senhas manualmente, dispersão das credenciais.

## 4. Funcionalidades Principais

| Código | Funcionalidade | Descrição |
|--------|---------------|-----------|
| F1 | CRUD de Conjuntos de Chaves | Criar, listar, editar e excluir conjuntos que agrupam chaves |
| F2 | CRUD de Chaves | Criar, listar, editar e excluir chaves (nome + valor) vinculadas a um conjunto |
| F3 | Copiar valor para clipboard | Botão para copiar o valor da chave com feedback visual |
| F4 | Gerar chave aleatória | Gerar valor aleatório forte para o campo valor da chave |
| F5 | Importar `.env` | Importar chaves a partir de um arquivo `.env` dentro de um conjunto |
| F6 | Exportar `.env` | Exportar as chaves de um conjunto para arquivo `.env` |
| F7 | Pesquisar chaves por nome | Busca rápida por nome de chave (global ou dentro do conjunto) |

## 5. Requisitos Funcionais (RF)

- **RF1:** O sistema deve permitir criar, listar, editar e excluir **conjuntos** de chaves.
- **RF2:** O sistema deve permitir criar, listar, editar e excluir **chaves** (compostas por nome e valor) associadas a um conjunto.
- **RF3:** Uma chave sempre pertence a exatamente um conjunto; não deve existir chave "órfã".
- **RF4:** O sistema deve permitir **copiar** o valor de uma chave para a área de transferência com confirmação visual.
- **RF5:** O sistema deve permitir **gerar um valor aleatório** para o campo valor de uma chave.
- **RF6:** O sistema deve permitir **importar** chaves a partir de um arquivo `.env` dentro de um conjunto, respeitando o formato `NOME=valor`.
- **RF7:** O sistema deve permitir **exportar** as chaves de um conjunto para um arquivo `.env` no formato `NOME=valor`.
- **RF8:** O sistema deve permitir **pesquisar** chaves por nome, com correspondência parcial (case-insensitive).
- **RF9:** Os valores das chaves não devem ser exibidos em texto claro por padrão na listagem (mascarados), com opção de revelar.
- **RF10:** Todas as operações de escrita devem validar os dados (nome obrigatório, sem duplicidade dentro do conjunto, formato válido).

## 6. Requisitos Não Funcionais (RNF)

- **RNF1 — Stack Frontend:** Nuxt 4, Pinia (gerenciamento de estado) e Tailwind CSS.
- **RNF2 — Stack Backend:** API Routes do Nuxt + Prisma ORM para persistência.
- **RNF3 — Estrutura Backend:** código na pasta `./src/frontend/server`, organizado em **módulos**; cada módulo contém `controller`, `service`, `schemas` e `types`; nas API routes os dados devem ser **validados com os schemas** antes de executar o controller.
- **RNF4 — UX/UI:** visual bonito, elegante e profissional, com boas práticas de UX e UI design (feedback, estados de loading/erro/vazio, responsividade, acessibilidade).
- **RNF5 — Performance:** respostas das API routes em tempo adequado para operações CRUD simples; busca eficiente por nome.
- **RNF6 — Segurança:** valores de chaves tratados como dados sensíveis; validação no backend (não confiar apenas no frontend); evitar logs de valores em claro.
- **RNF7 — Manutenibilidade:** módulos backend com responsabilidade única (controller/service/schemas/types).

## 7. Restrições e Limitações

- **R1:** Não há autenticação/autorização de usuários no escopo atual (uso pessoal/interno). Se necessário, deve ser tratada como backlog futuro.
- **R2:** O backend é monolítico via API Routes do Nuxt (sem microserviços).
- **R3:** Não há requisito de multiusuário, permissões ou compartilhamento entre contas nesta versão.
- **R4:** Não há requisito de criptografia em repouso definido pelo cliente; fica como decisão do Arquiteto.
- **R5:** O nome e o valor da chave são strings; valores binários não são suportados.
- **R6:** A importação via `.env` aceita linhas `NOME=valor`; comentários e linhas vazias devem ser ignorados.

## 8. Jornada do Usuário (Fluxo Principal)

1. **Chegada:** usuário acessa a aplicação e visualiza a listagem de conjuntos.
2. **Criar conjunto:** cria um conjunto (ex.: "API Stripe") para organizar as credenciais.
3. **Adicionar chave:** adiciona chaves ao conjunto informando nome e valor (ou usando o gerador aleatório).
4. **Usar:** busca a chave pelo nome, revela/copia o valor para a área de transferência.
5. **Transportar:** exporta o conjunto para `.env` ou importa de um `.env` existente.
6. **Manter:** edita ou remove chaves/conjuntos conforme necessário.

## 9. Premissas e Dependências

- **P1:** Banco de dados gerenciado pelo Prisma ORM (provedor definido pelo Arquiteto, ex.: SQLite para MVP).
- **P2:** Estado global de frontend (cache de conjuntos/chaves) via Pinia.
- **P3:** Componentes de UI com Tailwind CSS (sem biblioteca externa de componentes).
- **D1:** Depende do Arquiteto para decisões de schema/modelo de dados.
- **D2:** Depende do UX/UI Designer para definição do design system e do Dev Frontend para implementação.

## 10. Fora de Escopo (MVP)

- Autenticação e permissões.
- Versionamento de valores (histórico de alterações).
- Criptografia de valores em repouso.
- API pública/consumidores externos.
- Funcionalidades mobile nativas.
