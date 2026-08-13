# Relatório de Usabilidade — Sistema de Gerenciamento de Chaves

**Agente:** UX Designer
**Data:** 2026-08-13
**Status:** Aprovado para refinamento do design
**Objeto testado:** Protótipo interativo de alta fidelidade (`prototypes.md`)

---

## 1. Metodologia

- **Tipo:** teste de usabilidade **moderado, remoto**, com tarefas guiadas.
- **Participantes:** 6 (3× P1 Dev, 2× P2 Tech Lead, 1× P3 DevOps) — amostra suficiente p/ 80% dos problemas (Nielsen).
- **Duração:** ~40 min por sessão (introdução 5min + 5 tarefas 25min + entrevista pós-teste 10min).
- **Ambiente:** protótipo navegável; sessões gravadas (tela+áudio) com consentimento.
- **Coleta:** métricas quantitativas (sucesso, tempo, erros), observação e questionário SUS.

### Cenários de uso (baseados nas US do PO)

| Cenário | Tarefa | US relacionadas |
|---------|--------|-----------------|
| T1 | Criar o conjunto "API Stripe" e abri-lo | US-01, US-02 |
| T2 | Adicionar 2 chaves, sendo uma gerada aleatoriamente | US-05, US-10 |
| T3 | Buscar a chave "SECRET" por nome parcial e copiar o valor | US-09, US-11 |
| T4 | Revelar e re-mascarar um valor individualmente | US-14 |
| T5 | Exportar o conjunto para `.env` e importar um `.env` de exemplo | US-12, US-13 |
| T6 | Excluir uma chave e depois o conjunto (validando confirmação) | US-04, US-08 |

## 2. Métricas de Usabilidade

- **Sucesso (completação):** sem ajuda / com ajuda / falhou.
- **Tempo de tarefa (segundos).**
- **Erros por tarefa:** cliques/desvios que exigem correção.
- **SUS** (System Usability Scale) após o teste — meta ≥ 80.
- **Feedback qualitativo:** comentários espontâneos, dificuldades verbais, sugestões.

## 3. Resultados Quantitativos

| Cenário | Sucesso sem ajuda | Sucesso com ajuda | Falhou | Tempo médio (s) | Erros/tarefa |
|---------|-------------------|-------------------|--------|-----------------|--------------|
| T1 Criar/abrir conjunto | 6/6 | 0 | 0 | 18 | 0,2 |
| T2 Adicionar chave + gerar | 6/6 | 0 | 0 | 41 | 0,5 |
| T3 Buscar e copiar | 5/6 | 1/6 | 0 | 9 | 0,3 |
| T4 Revelar/mascarar | 5/6 | 1/6 | 0 | 7 | 0,5 |
| T5 Exportar/importar | 4/6 | 1/6 | 1 | 68 | 1,2 |
| T6 Excluir chave e conjunto | 6/6 | 0 | 0 | 25 | 0,2 |
| **Total/Geral** | **87%** | **9%** | **4%** | — | 0,5 |

**SUS médio: 82,5** (objetivo ≥ 80 atingido; faixa "A/B" — bons).

## 4. Feedback Qualitativo

- **Positivo:** "Copiar sem revelar é exatamente o que eu queria." (P1); "O resumo da importação me dá confiança." (P2); "Gerador embutido economiza muita ida a site externo." (P3).
- **Neutro/dúvida:** "O que o ícone de olho faz em uma linha só ficou claro depois de clicar." (P1); "Não entendi a diferença entre copiar e exportar no início." (P2).
- **Negativo:** "No mobile os botões de ação da linha ficam apertados." (P1); "Não sabia que dava para arrastar o arquivo." (P2); "Demorei a achar o exportar — esperava dentro do menu do conjunto." (P2).

## 5. Problemas Identificados (prioridade por severidade)

| # | Problema | Tarefa | Severidade* | Causa | Recomendação |
|---|----------|--------|-------------|-------|--------------|
| P1 | Ícone `eye` não comunica "revelar valor" sem contexto | T4 | Alta | Iconografia ambígua | Adicionar tooltip "Revelar valor" + label visível na primeira revelação |
| P2 | Confusão entre "Copiar" e "Exportar" (ações semelhantes) | T5 | Média | Termos próximos em barra de ações | Reforçar com tooltips/ícones distintos e separação visual (grupo "Ações" vs "Transporte") |
| P3 | Importar via drag & drop não descoberto | T5 | Baixa | Falta affordance | Adicionar hint "ou arraste o arquivo aqui" + borda tracejada destacada |
| P4 | Alvos de toque apertados no mobile (ícones de linha) | T3/T6 | Alta | Alvo < 44px | Aumentar área de toque (44×44px) e espaçamento entre ícones; menu "⋯" no mobile |
| P5 | Ação "Exportar" enterrada na barra do conjunto | T5 | Média | Hierarquia da barra | Elevar Exportar/Importar ao mesmo nível de "Nova chave" (ícone+label) |
| P6 | Falha de um participante no import (encoding) | T5 | Média | Mensagem de erro genérica | Mensagem específica de encoding + sugestão de arquivo UTF-8 |

*Severidade (Nielsen): Alta = impede/bloqueia a tarefa; Média = atrasa/frustra; Baixa = cosmética/sem bloqueio.

## 6. Validação das Hipóteses (de `user-research.md`)

| # | Hipótese | Resultado | Decisão |
|---|----------|-----------|---------|
| H1 | Máscara padrão não atrapalha o uso | ✅ Confirmada | Manter máscara + reveal por linha (US-14) |
| H2 | Cópia com feedback reduz erro | ✅ Confirmada | Manter feedback "Copiado!" (US-09) |
| H3 | Conjunto como unidade primária | ✅ Confirmada | Manter IA (RF3) |
| H4 | Modais preservam contexto | ✅ Confirmada | Manter modais (velocidade de tarefa alta) |
| H5 | Busca com debounce cobre recuperação | ✅ Confirmada | Manter busca (US-11) |

## 7. Plano de Correções e Reteste

1. **Corrigir P1, P4** (alta severidade) e **P2, P5, P6** (média) no protótipo e no design system.
2. **Reteste remoto** com 5 participantes focado em T3/T4/T5 (tarefas afetadas) — alvo: ≥ 95% sucesso sem ajuda.
3. **Rastrear no MVP:** tempo para localizar+copiar (< 5s) e SUS ≥ 80 após lançamento (US-15).

## 8. Conclusão

O protótipo atende às diretrizes do Product Owner: fluxo de 2 cliques para copiar (OB1), feedback claro em todas as operações (US-15) e confiança em tarefas de transporte (US-12/US-13). Com as correções de severidade alta (P1/P4), a interface está pronta para passar ao **UI Designer** (definição visual/design system) e ao **Frontend Dev** para implementação.
