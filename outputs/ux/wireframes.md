# Wireframes — Sistema de Gerenciamento de Chaves

**Agente:** UX Designer
**Data:** 2026-08-13
**Status:** Aprovado para prototipação
**Base:** `user-research.md`, `outputs/product-owner/*`

---

## 1. Fluxo de Navegação (Sitemap)

```
┌─────────────────────────────────────────────────────────────┐
│  HOME — Listagem de Conjuntos (US-01, US-02)               │
│  [＋ Novo conjunto]                                         │
├─────────────────────────────────────────────────────────────┤
│  CONJUNTO — Listagem de Chaves (US-05..09, US-11, US-14)   │
│  [＋ Nova chave] [⬆ Importar .env] [⬇ Exportar .env]      │
│  [🔍 Buscar por nome]                                       │
└─────────────────────────────────────────────────────────────┘
        │                              │
        ▼                              ▼
 Modal Conjunto                  Modal Chave
 (US-01/03)                      (US-05/07, US-10)
        │                              │
        ▼                              ▼
 Diálogo Confirmação           Diálogo Confirmação
 exclusão (US-04)              exclusão (US-08)

 Modal Importar .env (US-12)
 Modal Resultado Export (US-13)
```

**Regra de navegação:** 2 níveis no máximo; nenhum fluxo exige mais que 2 cliques para a ação principal (copiar) a partir da home (OB1).

## 2. Hierarquia de Informação

- **Nível 1 — Home:** título, busca global futura (fora de escopo), grid de cards de conjuntos (nome + contagem de chaves), CTA primário "Novo conjunto", estados vazio/erro/loading.
- **Nível 2 — Conjunto:** breadcrumb de volta, nome do conjunto (edição inline), barra de ações (Nova chave, Importar, Exportar), busca, lista de chaves (nome / valor mascarado / ações copiar-revelar-editar-excluir), rodapé com total.
- **Modais:** sempre 1 ação primária destacada; conteúdo curto (formulários de 1–2 campos).

## 3. Wireframes por Tela

> Legenda: `[btn]` botão, `[icon]` ícone, `[input]` campo, `|` separador visual, `...` mascaramento, `@` foco/estado.

### W1 — Home: Listagem de Conjuntos

```
┌────────────────────────────────────────────────────────────────┐
│ 🔐 Credenciais                          [＋ Novo conjunto]     │
│ Seus conjuntos de chaves (2)                                   │
├────────────────────────────────────────────────────────────────┤
│ ┌────────────────────┐ ┌────────────────────┐                  │
│ │ API Stripe         │ │ GitHub Tokens      │                  │
│ │ ▸ 12 chaves        │ │ ▸ 5 chaves         │                  │
│ │ [Abrir] [⋯]        │ │ [Abrir] [⋯]        │                  │
│ └────────────────────┘ └────────────────────┘                  │
├────────────────────────────────────────────────────────────────┤
│ Estados:  ▪ loading → skeleton de cards (3 blocos cinza)       │
│           ▪ vazio  → "Nenhum conjunto ainda" + [Criar primeiro]│
│           ▪ erro   → "Não foi possível carregar" + [Tentar de novo] │
└────────────────────────────────────────────────────────────────┘
```

**Anotações:**
- Card clicável abre o conjunto; menu `[⋯]` oferece Renomear / Excluir (US-03/04).
- Contagem de chaves no card orienta a decisão (US-02).
- No mobile: cards empilham em 1 coluna (ver §6).

### W2 — Conjunto: Listagem de Chaves

```
┌────────────────────────────────────────────────────────────────┐
│ ← Conjuntos        API Stripe                    [⋯]            │
│ 12 chaves · [＋ Nova chave] [⬆ Importar] [⬇ Exportar]         │
├────────────────────────────────────────────────────────────────┤
│ 🔍 [Buscar por nome............]                               │
├────────────────────────────────────────────────────────────────┤
│ Nome            Valor        Ações                             │
│ ──────────────────────────────────────────────                 │
│ STRIPE_KEY      ••••••••     [copy][eye][edit][trash]           │
│ STRIPE_SECRET   ••••••••     [copy][eye][edit][trash]           │
│ PUBLIC_...      (sem valor)  [copy][eye][edit][trash]           │
├────────────────────────────────────────────────────────────────┤
│ Estados: ▪ loading → skeleton de linhas                         │
│          ▪ vazio  → "Nenhuma chave. Adicione a primeira."       │
│                     + [＋ Nova chave]                           │
│          ▪ busca sem resultado → "Nenhuma chave encontrada"     │
└────────────────────────────────────────────────────────────────┘
```

**Anotações:**
- **Valor mascarado** por padrão (`••••••••`, US-14); `[eye]` revela individualmente; `(sem valor)` quando vazio (não mascarado).
- `[copy]` copia sem revelar (US-09) e exibe "Copiado!" (feedback em §4).
- Ações ficam visíveis em hover (desktop) e sempre visíveis (mobile); respeitam alvo mínimo de toque (44×44).
- Busca filtra em tempo real com debounce ~300ms, case-insensitive (US-11).

### W3 — Modal: Criar / Editar Conjunto (US-01/03)

```
┌──────────────────────────────────────┐
│ Novo conjunto                   [×]  │
│ ┌──────────────────────────────┐     │
│ │ Nome*  [ API Stripe          ]│     │
│ └──────────────────────────────┘     │
│  Erro: "Já existe um conjunto com    │
│  esse nome" (duplicado, US-01)       │
│                       [Cancelar] [Salvar] │
└──────────────────────────────────────┘
```

**Anotações:**
- 1 campo (nome) para mínima fricção; validação inline após tentativa de envio.
- Regras US-01: obrigatório, 1–100 caracteres, sem duplicidade (case-insensitive).
- `Enter` salva; `Esc` cancela; foco inicial no campo.

### W4 — Modal: Criar / Editar Chave (US-05/07, US-10)

```
┌──────────────────────────────────────────────┐
│ Nova chave · API Stripe                [×]   │
│ Nome*  [ STRIPE_KEY                    ]     │
│ Valor  [ sk_live_4f••••••••••••••      ] [🎲] │
│        (mascarado; [eye] revela)              │
│ [🎲 Gerar aleatório]  tamanho [32▾] força [Símbolos ▾] │
│  Erro: "Já existe uma chave com esse nome"    │
│                        [Cancelar] [Salvar]    │
└──────────────────────────────────────────────┘
```

**Anotações:**
- Nome obrigatório, único no conjunto (US-05). Valor pode ficar vazio.
- `[🎲]` (ao lado do campo) e botão "Gerar aleatório" preenchem o valor; usuário pode editar antes de salvar (US-10).
- Configurações de geração (tamanho 8–128, conjunto de caracteres) ficam em seção colapsável com padrões seguros.
- Valor é mascarado no campo; revelar é opcional e nunca logado (RNF6).

### W5 — Modal: Importar `.env` (US-12)

```
┌──────────────────────────────────────────────┐
│ Importar .env · API Stripe             [×]   │
│ [Selecionar arquivo .env]  (drag & drop)     │
│ ────────────────────────────────────────     │
│ Resumo:  12 chaves importadas                │
│          1 ignorada (nome duplicado)         │
│          2 linhas inválidas (sem NOME=valor) │
│                                             │
│ ⚠ As duplicadas não foram sobrescritas.     │
│                        [Concluir]            │
└──────────────────────────────────────────────┘
```

**Anotações:**
- Aceita apenas `.env`/texto; comentários `#` e linhas vazias ignorados (R6).
- **Resumo claro** do que entrou/ignorou (criterio US-12); padrão: não sobrescrever duplicados.
- Erros de encoding exibidos claramente; conjunto inexistente → `404` com mensagem amigável.

### W6 — Diálogo: Confirmar Exclusão (US-04/08)

```
┌──────────────────────────────────────┐
│ Excluir "API Stripe"?          [×]   │
│ ⚠ Isso removerá o conjunto e as     │
│   12 chaves dentro dele.            │
│                    [Cancelar] [Excluir] │
└──────────────────────────────────────┘
```

**Anotações:**
- Confirmação obrigatória para toda ação destrutiva (US-04/08).
- Texto comunica efeito **em cascata** quando aplicável (R6 de US-04).
- Botão destrutivo em cor de perigo; ação primária padrão = "Cancelar" (segurança).

### W7 — Feedback: Exportar `.env` (US-13)

```
Toast (topo, 3s):
┌────────────────────────────────┐
│ ✅ arquivo "api-stripe.env"     │
│    baixado (12 chaves)         │
└────────────────────────────────┘
```

**Anotações:**
- Download determinístico, ordenado por nome, nome do arquivo `<conjunto>.env` sanitizado (US-13).
- Conjunto sem chaves: toast de aviso "O conjunto não possui chaves" sem gerar arquivo.
- Escape de valores com quebras de linha/caracteres especiais conforme formato `.env`.

## 4. Interações-Chave

| Interação | Comportamento |
|-----------|---------------|
| Copiar (US-09) | Copia para clipboard sem revelar; botão muda para "Copiado!" por 2s com check verde; erro amigável se clipboard indisponível |
| Revelar (US-14) | Toggle individual por linha; máscara reaplicada ao sair da página; estado independente por linha |
| Buscar (US-11) | Debounce 300ms, case-insensitive, termo trimado; lista filtra sem recarregar a página |
| Gerar aleatório (US-10) | Preenche campo valor com string forte configurável; editável; nunca logado |
| Abrir conjunto | Transição suave (fade/slide sutil); breadcrumb/voltar retorna à home preservando scroll |
| Excluir | Diálogo de confirmação; após sucesso, lista atualiza e toast informa |

## 5. Estados Obrigatórios (por tela)

| Tela | Loading | Vazio | Erro | Sucesso |
|------|---------|-------|------|---------|
| Home (W1) | Skeleton cards | CTA "Criar primeiro" | Msg + "Tentar de novo" | Toast "Conjunto criado" |
| Conjunto (W2) | Skeleton linhas | CTA "Nova chave" | Msg + retry | Toast operação |
| Modal criar/editar | Botão "Salvar" desabilitado + spinner | — | Validação inline + toast | Fecha modal, lista atualiza |
| Importar (W5) | Spinner no botão | Resumo "0 chaves" | Encoding/inválido | Resumo com contadores |
| Exportar (W7) | Spinner | Aviso sem chaves | Toast erro | Toast sucesso + download |

## 6. Responsividade

| Breakpoint | Largura | Comportamento |
|------------|---------|---------------|
| Mobile | < 640px | 1 coluna; cards empilham; ações sempre visíveis; modais em tela cheia (bottom sheet); busca em linha própria |
| Tablet | 640–1024px | 2 colunas de cards; tabela de chaves compacta (nome + valor + menu de ações) |
| Desktop | ≥ 1024px | Grid 3–4 colunas; tabela completa com ações em hover; modais centralizados |

- Alvos de toque ≥ 44×44px em mobile; scroll horizontal nunca obrigatório.
- Conteúdo em container centralizado (máx. 1200px) com margens consistentes.

## 7. Acessibilidade (WCAG AA — US-15)

- Foco visível em todos os elementos interativos; navegação por teclado completa (Tab, Enter, Esc, atalho `/` para busca).
- Rótulos associados a todos os campos (`label for`/aria); erros anunciados por leitor de tela.
- Botões de ícone possuem `aria-label` ("Copiar valor", "Revelar valor", etc.).
- Contraste de textos ≥ 4.5:1; estado de erro com ícone + texto (não só cor).
- Modais: focus trap, fechamento por Esc, `role="dialog"`/`aria-modal`.
