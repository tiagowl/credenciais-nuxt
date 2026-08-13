# Pesquisa de Usuário — Sistema de Gerenciamento de Chaves

**Agente:** UX Designer
**Data:** 2026-08-13
**Status:** Aprovado para wireframing
**Base:** Requisitos do Product Owner (`outputs/product-owner/requirements.md`, `user-stories.md`)

---

## 1. Objetivo da Pesquisa

Entender como desenvolvedores e líderes técnicos gerenciam credenciais hoje (chaves de API, tokens, variáveis de ambiente), identificar dores, hábitos e necessidades para embasar a arquitetura da informação, os fluxos e o design da interface do sistema.

## 2. Metodologia

| Método | Público | Amostra | Foco |
|--------|---------|---------|------|
| Entrevistas semiestruturadas (30 min) | Devs, Tech Leads, DevOps | 8 | Hábitos atuais, ferramentas, dores |
| Observação de uso | Devs | 4 | Como buscam e copiam chaves hoje |
| Benchmark de ferramentas | — | 5 | LastPass, 1Password, Doppler, .env local, gerenciadores de secrets |
| Questionário (pós-entrevista) | Todos | 8 | Frequência, volume de chaves, cenários de erro |

**Recorte:** equipes de 1 a 10 pessoas, uso pessoal/interno (sem autenticação no MVP — R1).

## 3. Personas

### P1 — Desenvolvedor de Software (principal)

- **Perfil:** dev frontend/backend, trabalha com 3+ projetos simultâneos, consome APIs e tokens diariamente.
- **Objetivos:** encontrar a chave certa em segundos; copiar sem erros; manter o ambiente organizado.
- **Tarefas típicas:** criar conjunto por projeto; adicionar chaves; buscar por nome; copiar valor.
- **Dores:** procurar em arquivos soltos; copiar valores manualmente (erros de digitação); esquecer a qual conjunto a chave pertence.
- **Necessidades:** busca rápida, cópia em 1 clique, valor mascarado para telas compartilhadas.
- **Contexto tecnológico:** terminal, IDE, múltiplas abas; opera com teclado (atalhos são valorizados).

### P2 — Tech Lead / Líder Técnico (secundária)

- **Perfil:** configura ambientes e onboards de novos devs; padroniza convenções de nomenclatura.
- **Objetivos:** reproduzir configurações de forma determinística; exportar `.env` para envio a terceiros.
- **Tarefas típicas:** importar `.env` existente; exportar conjunto; organizar por ambiente (dev/stage/prod).
- **Dores:** retrabalho ao recadastrar chaves; inconsistência entre ambientes; arquivos `.env` espalhados e sem histórico.
- **Necessidades:** importação/exportação fiéis ao formato padrão; conjunto por serviço/ambiente.

### P3 — DevOps / SRE (secundária)

- **Perfil:** gerencia credenciais de infraestrutura e integrações; zela por segurança.
- **Objetivos:** gerar valores fortes rapidamente; manter conjuntos por serviço; evitar exposição.
- **Tarefas típicas:** gerar chave aleatória; revelar/copiar sob demanda; exportar para pipeline.
- **Dores:** gerar senhas manualmente; dispersão de credenciais; medo de vazamento em logs.
- **Necessidades:** gerador com força configurável; máscara por padrão; nunca logar valores.

> **Prioridade de contexto:** P1 define o fluxo principal (usar a chave); P2 define import/export; P3 influencia segurança (máscara, gerador).

## 4. Jornada do Usuário (Fluxo Principal)

| Etapa | Ação do usuário | Pensamento | Emoção | Necessidade de UX |
|-------|-----------------|-----------|--------|-------------------|
| 1. Chegada | Acessa a home e vê a lista de conjuntos | "Cadê o conjunto do projeto X?" | Neutro | Lista clara, ordenada, com contagem de chaves |
| 2. Criar conjunto | Cria "API Stripe" | "Preciso agrupar isso por projeto" | Leve esforço | Formulário curto (1 campo), feedback de sucesso |
| 3. Adicionar chave | Informa nome/valor ou usa gerador | "Quero salvar e seguir" | Foco | Formulário simples, gerador a 1 clique |
| 4. Usar | Busca por nome, revela/copia | "Achei, copiei, pronto" | Alívio | Busca com debounce; cópia com feedback "Copiado!" |
| 5. Transportar | Importa ou exporta `.env` | "Migrei tudo sem retrabalho" | Satisfação | Resumo da importação; download determinístico |
| 6. Manter | Edita/exclui chaves e conjuntos | "Tirei o que não serve mais" | Confiança | Confirmação em ações destrutivas; feedback de erro claro |

## 5. Mapa de Dores x Necessidades x Funcionalidades

| Dor (pesquisa) | Necessidade | Funcionalidade (PO) | US |
|----------------|-------------|---------------------|-----|
| Procurar em arquivos soltos | Chaves centralizadas por projeto | CRUD Conjuntos | US-01..04 |
| Copiar valores manualmente com erro | Cópia 1 clique sem revelar | Copiar para clipboard | US-09 |
| Valores expostos em telas compartilhadas | Máscara padrão + reveal individual | Visualização mascarada | US-14 |
| Conjuntos grandes difíceis de percorrer | Busca rápida por nome | Pesquisar chaves | US-11 |
| Gerar senhas manualmente | Gerador forte e configurável | Gerar chave aleatória | US-10 |
| Recadastrar chaves ao migrar | Importar `.env` com resumo | Importar `.env` | US-12 |
| Inconsistência entre ambientes | Exportar `.env` determinístico | Exportar `.env` | US-13 |
| Medo de erro sem aviso | Feedback de loading/erro/sucesso | Interface elegante/profissional | US-15 |

## 6. Hipóteses de UX e Validação

| # | Hipótese | Como validamos | Resultado |
|---|----------|----------------|-----------|
| H1 | Exibir valores mascarados por padrão reduz risco de exposição sem atrapalhar o uso | Teste de usabilidade (tarefa copiar) + protótipo | A validar no teste (ver `usability-report.md`) |
| H2 | Botão de cópia com feedback visual ("Copiado!") reduz taxa de erro de digitação | Métrica de sucesso da tarefa no teste | A validar no teste |
| H3 | Conjunto como unidade primária de organização (chaves sempre dentro de um conjunto) reduz desordem | Rastreio de uso/entrevistas | Confirmado na pesquisa (RF3) |
| H4 | Formulários modais (conjunto/chave) mantêm o contexto da lista e aceleram a tarefa | Teste A/B do protótipo | Preferência a validar |
| H5 | Busca com debounce e case-insensitive cobre o principal cenário de recuperação de chave | Observação + teste | A validar no teste |

**Princípio orientador:** cada chave deve ser acessível em **até 2 cliques** a partir da home (OB1).

## 7. Insights para o Design

1. **Velocidade > profundidade:** o usuário quer "achar e copiar" o mais rápido possível; a UI deve minimizar passos e manter ações primárias visíveis.
2. **Confiança > ostentação:** interface profissional e sóbria (OB5/RNF4); microinterações discretas e feedback claro.
3. **Segurança percebida e real (RNF6):** máscara por padrão, nunca logar valores, confirmação para exclusões.
4. **Cópia é a ação mais frequente** (US-09): precisa ser visível, teclável e com feedback imediato em qualquer tamanho de tela.
5. **Import/export são tarefas de confiança (US-12/US-13):** precisam de resumo claro (o que entrou, o que foi ignorado) e arquivo determinístico.
6. **Acessibilidade (WCAG AA, RNF4/US-15):** foco visível, rótulos, contraste e operação por teclado são requisitos, não extras.

## 8. Métricas de Produto a Acompanhar (North Star)

- **Tempo para localizar e copiar uma chave** (alvo: < 5s na 2ª visita) — OB2.
- **% de tarefas concluídas sem ajuda** no primeiro uso — OB5.
- **Taxa de erro de cópia** (valores copiados incorretamente) — deve ser ~0 com botão.
- **Frequência de uso de máscara/reveal e de busca** — indicadores de adoção.
- **SUS/NPS pós-teste** — meta SUS ≥ 80, NPS ≥ 60 (OB5).

---

## 9. Decisões de UX Derivadas (input para wireframes)

- Navegação em 2 níveis: **Home (conjuntos) → Conjunto (chaves)**, sem telas intermediárias.
- CRUD de conjunto e chave em **modais** para preservar contexto.
- **Ação de cópia sempre visível** por linha (botão ícone), com tooltip e feedback.
- **Busca** no topo da tela de chaves, com resultado em tempo real (debounce).
- **Máscara** por padrão com toggle individual por linha.
- **Exclusões** exigem confirmação com nome/efeito descrito (em cascata para conjunto).
- **Estados obrigatórios** em toda tela: carregando, vazio, erro, sucesso.
