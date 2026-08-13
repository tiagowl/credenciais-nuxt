# Protótipos Interativos — Sistema de Gerenciamento de Chaves

**Agente:** UX Designer
**Data:** 2026-08-13
**Status:** Aprovado para teste de usabilidade e desenvolvimento
**Base:** `wireframes.md` (telas W1–W7)

> Protótipo de **alta fidelidade navegável** (Figma). Este documento especifica todas as interações funcionais, estados, transições e feedbacks para reprodução fiel no frontend (Nuxt 4 + Pinia + Tailwind) e para orientar o Tester.

---

## 1. Mapa de Telas (Fluxo Navegável)

| # | Tela | Entrada | Saídas |
|----|------|---------|--------|
| S1 | Home (conjuntos) | App (raiz) | S2, S3, S6 |
| S2 | Conjunto (chaves) | clique em card | S1 (voltar), S4, S5, S6, S7 |
| S3 | Modal Criar/Editar Conjunto | "+ Novo conjunto" / menu ⋯ | S1 |
| S4 | Modal Criar/Editar Chave | "+ Nova chave" / editar linha | S2 |
| S5 | Modal Importar `.env` | "Importar" | S2 |
| S6 | Diálogo Confirmar Exclusão | menu ⋯ / trash | S1 ou S2 |
| S7 | Feedback Exportar `.env` | "Exportar" (toast) | S2 |

**Hotspots de navegação:** todos os cards/menus/botões são clicáveis; breadcrumb "← Conjuntos" volta à home preservando o estado anterior.

## 2. Interações Funcionais (por US)

### US-01/US-03 — Criar / Editar Conjunto (S3)
- Abrir modal com foco automático no campo Nome; `Enter` salva, `Esc` cancela.
- Validação inline: campo obrigatório, 1–100 chars, sem duplicidade (case-insensitive).
- Botão "Salvar" desabilitado enquanto inválido; spinner durante a chamada.
- Sucesso: modal fecha + card aparece na home + toast "Conjunto criado".
- Erro duplicado: mensagem inline vermelha + foco no campo (não fecha o modal).

### US-02 — Listar Conjuntos (S1)
- Skeleton de cards enquanto carrega; estado vazio com CTA "Criar primeiro conjunto".
- Estado de erro com botão "Tentar novamente" (retry da API).
- Card exibe nome + contagem de chaves; contagem atualizada após mudanças.

### US-04 — Excluir Conjunto (S6)
- Menu ⋯ → "Excluir" abre diálogo descrevendo a exclusão **em cascata** ("removerá o conjunto e suas N chaves").
- Botão "Excluir" em cor de perigo; foco inicial em "Cancelar".
- Sucesso: card some + toast "Conjunto excluído". Erro 404: lista atualiza com toast.

### US-05/US-07 — Criar / Editar Chave (S4)
- Foco inicial em Nome; valor pode ficar vazio.
- Regras: nome único no conjunto; valor aceito de qualquer tamanho.
- Campo valor **mascarado** com ícone de revelar; gerador 🎲 disponível.
- Sucesso: linha aparece/atualiza na lista com valor mascarado + toast.

### US-06 — Listar Chaves (S2)
- Skeleton de linhas; estado vazio com CTA "+ Nova chave".
- Linha = nome, valor mascarado (`••••••••`), ações: copiar, revelar, editar, excluir.
- Valor vazio exibido como "(sem valor)" — **não** mascarado.

### US-08 — Excluir Chave (S6)
- Ícone trash → diálogo de confirmação ("Excluir a chave STRIPE_KEY?").
- Sucesso: linha some + toast; erro 404: lista atualiza.

### US-09 — Copiar para Clipboard (S2)
- Clique em copiar: copia valor (sem revelar), ícone → check verde, label "Copiado!" por 2s; reverter.
- Clipboard indisponível: toast de erro amigável ("Não foi possível copiar").
- Valor vazio: copia string vazia ou exibe aviso "sem valor".
- Cliques rápidos repetidos não geram erro (debounce da animação).

### US-10 — Gerar Chave Aleatória (S4)
- Botão 🎲 / "Gerar aleatório": preenche o campo Valor com string forte.
- Configurações colapsáveis: tamanho (8–128, padrão 32) e conjunto de caracteres (Símbolos padrão).
- Valor gerado **nunca é logado**; usuário pode editar antes de salvar.

### US-11 — Pesquisar por Nome (S2)
- Input no topo; debounce 300ms; case-insensitive; termo trimado.
- Filtra a lista sem recarregar; sem resultado → "Nenhuma chave encontrada" com botão limpar.

### US-12 — Importar `.env` (S5)
- Seleção de arquivo (drag & drop opcional); apenas `.env`/texto.
- Resultado em **resumo**: X importadas / Y ignoradas (duplicadas) / Z inválidas.
- Duplicadas **não** são sobrescritas (informado no resumo); arquivo vazio → "0 chaves".
- Encoding inválido: mensagem clara; erro 404 no conjunto: mensagem amigável.

### US-13 — Exportar `.env` (S7)
- Clique em Exportar: spinner → download `<conjunto>.env` (nomes ordenados, escapados).
- Conjunto vazio: aviso "O conjunto não possui chaves" (sem download).
- Sucesso: toast "arquivo baixado (N chaves)".

### US-14 — Máscara de Valores (S2)
- Todos os valores mascarados ao carregar; toggle `eye` revela **apenas** aquela linha.
- Múltiplas linhas reveladas simultaneamente; máscara reaplicada ao sair da página.
- Valor vazio sempre "(sem valor)".

### US-15 — Interface Elegante/Profissional (global)
- Feedback em toda operação (toast, skeleton, spinner); retry em erros.
- Navegação por teclado completa; foco visível; WCAG AA; responsivo.

## 3. Estados da Interface (matriz de componentes)

| Componente | Default | Hover | Focus | Disabled | Loading | Erro | Sucesso |
|------------|---------|-------|-------|----------|---------|------|---------|
| Botão primário | preenchido | +escuro | ring foco | 40% opac. | spinner | — | — |
| Botão secundário | outline | +fundo sutil | ring foco | 40% opac. | spinner | — | — |
| Botão de ícone (copiar) | ghost | fundo sutil | ring foco | — | — | toast erro | check verde 2s |
| Input | borda | borda+ | ring foco | fundo cinza | — | borda vermelha + msg | check verde (validação) |
| Card conjunto | sombra leve | elevado + borda | ring foco | — | skeleton | — | — |
| Linha de chave | divisória | fundo zebra | ring foco | — | skeleton | — | — |
| Toggle revelar | olho | fundo sutil | ring foco | — | — | — | olho cortado (revelado) |
| Toast | slide-in topo | — | — | — | — | vermelho/erro | verde/sucesso |
| Skeleton | pulsante | — | — | — | ativo | — | — |

## 4. Transições e Microinterações

| Transição | Comportamento | Duração |
|-----------|---------------|---------|
| Navegação S1↔S2 | fade + leve slide horizontal | 150–200ms |
| Abertura modal | fade + scale 0.96→1 (backdrop escurece) | 200ms |
| Fechamento modal | fade + scale 1→0.98 | 120ms |
| Toast | slide-in do topo, fade-out; auto 3s (erro: 4s) | 250ms |
| Copiar | ícone→check com escala (pop) | 200ms |
| Filtro de busca | lista anima reflow (fade leve por linha) | 150ms |
| Skeleton | opacidade pulsante 1→0.6 | 1.2s loop |
| Botões | hover/elevação e press (0.98) | 100–150ms |

> Preferência de movimento reduzida: todas as transições respeitam `prefers-reduced-motion` (sem animação além de fade).

## 5. Feedback Visual (padrões)

1. **Toast global** — sucesso (verde/check), erro (vermelho/alerta), info (neutro); posição topo, empilhável, aria-live.
2. **Validação inline** — mensagem sob o campo + ícone; erro anunciado por leitor de tela.
3. **Skeleton** — conteúdo futuro com pulsação; nunca spinner central sem contexto.
4. **Estados vazios** — ilustração/ícone + título + CTA principal (nunca tela "em branco").
5. **Confirmação destrutiva** — diálogo com efeito descrito e botão de perigo.

## 6. Navegação por Teclado (spec p/ dev)

| Atalho | Ação |
|--------|------|
| `/` | Foca a busca de chaves (S2) |
| `n` | Abre modal "Nova chave" (S2) ou "Novo conjunto" (S1) |
| `Esc` | Fecha modal/diálogo/toast |
| `Tab` | Ordem lógica de foco; foco visível obrigatório |
| `Enter` | Confirma formulário primário |
| `←` (breadcrumb) | Volta para a home |

## 7. Fluxo de Teste no Protótipo (roteiro)

1. Criar um conjunto → abrir → adicionar 2 chaves (uma via gerador 🎲).
2. Buscar uma chave por nome parcial e copiar o valor.
3. Revelar/mascarar uma chave individualmente.
4. Exportar `.env` e verificar o arquivo baixado.
5. Excluir uma chave e depois um conjunto (validar diálogos e cascata).
6. Importar um `.env` de exemplo e conferir o resumo (inclui 1 duplicada e 1 linha inválida).
