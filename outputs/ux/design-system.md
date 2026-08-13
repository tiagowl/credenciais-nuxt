# Design System — Sistema de Gerenciamento de Chaves

**Agente:** UX Designer
**Data:** 2026-08-13
**Status:** Estrutura UX aprovada — especificação visual a cargo do UI Designer
**Base:** `wireframes.md`, `prototypes.md`, `usability-report.md`

> Nível **UX** (estrutura, componentes, estados, acessibilidade, padrões de feedback). Os tokens visuais finais (paleta, tipografia, sombras) serão detalhados pelo **UI Designer** (`ui-designer-prompt.md`), preservando esta estrutura.

---

## 1. Princípios de Design

1. **Rápido e direto:** a ação mais frequente (copiar) nunca exige mais que 2 cliques (OB1).
2. **Elegante e profissional:** visual sóbrio, sem ruído; hierarquia clara (OB5/RNF4).
3. **Seguro por padrão:** valores mascarados, confirmações destrutivas, nada em claro em logs (RNF6).
4. **Consistente:** componentes e estados únicos para todos os fluxos (US-15).
5. **Acessível:** WCAG AA em contraste, foco, teclado e leitores de tela (US-15).

## 2. Grid e Layout

| Token | Valor | Uso |
|-------|-------|-----|
| Container | máx. 1200px, centralizado | Todas as telas |
| Breakpoints | <640 mobile · 640–1024 tablet · ≥1024 desktop | Responsividade |
| Colunas | 12-col grid (desktop), colapsa para 1 em mobile | Cards e listas |
| Espaçamento base | 4px (multiplicador 4/8/12/16/24/32) | Margens, gaps, padding |
| Raio de borda | S 6px / M 10px / L 14px / full (pill) | Inputs/cards/modais/badges |
| Sombra | sutil (elevação de cards e modais) | Depth sem exagero |

## 3. Hierarquia de Tipografia (estrutura)

| Nível | Uso | Tamanho (referência) | Peso |
|-------|-----|----------------------|------|
| Display | Nome do sistema / página | 28–32px | Semibold |
| Título 1 | Home "Seus conjuntos" | 24px | Semibold |
| Título 2 | Nome do conjunto na tela de chaves | 20px | Semibold |
| Corpo | Conteúdo, nomes de chave | 14–16px | Regular/Medium |
| Label/Caption | Rótulos, contagens, metadados | 12–13px | Medium |
| Mono | Valores de chave (máscara/claro) | 14px | Regular |

> Fonte final (família/weights) definida pelo UI Designer. Valores de chave devem usar face **monoespaçada** para legibilidade e diferenciação.

## 4. Componentes de UX (estrutura)

### 4.1 Botões
| Variante | Uso | Estados |
|----------|-----|---------|
| Primária | Ações principais ("Salvar", "Nova chave", "Novo conjunto") | default / hover / focus / disabled / loading (spinner) |
| Secundária | Ações alternativas ("Cancelar", "Exportar") | default / hover / focus / disabled |
| Ícone | Ações por linha (copiar, revelar, editar, excluir) | default / hover / focus; copiar com estado sucesso (check) |
| Perigo | Exclusões (dentro de diálogo) | default / hover / focus / disabled |
| Fantasma (ghost) | Ações leves (menus ⋯) | default / hover / focus |

**Regras:** mínimo alvo 44×44px em toque; label sempre presente em ações primárias; ícones com `aria-label`.

### 4.2 Formulários / Inputs
- Estrutura: label associado + campo + mensagem de ajuda/erro + estado sucesso.
- Estados: default / hover / focus (ring visível) / disabled / erro (borda + mensagem) / preenchido.
- Validação inline **após tentativa de envio**; erros anunciados por leitor de tela.
- Campo Valor: mascarado com toggle de revelar + botão gerador 🎲 (US-10/US-14).

### 4.3 Cards (Conjuntos)
- Conteúdo: nome, contagem de chaves, ações (abrir, menu ⋯).
- Estados: default / hover (elevado) / focus (keyboard).
- Clicável como um todo; alvo mínimo de toque no card.

### 4.4 Lista de Chaves (tabela)
- Colunas: Nome · Valor (mascarado) · Ações (copiar, revelar, editar, excluir).
- Valor mascarado: `••••••••`; vazio exibe "(sem valor)" (não mascarado).
- Ações: hover (desktop) / sempre visíveis (mobile) — ver correção P4 do relatório.
- Estados: loading (skeleton), vazio, erro, com dados.

### 4.5 Modal / Diálogo
- Modal de formulário: 1 ação primária + cancelar; `Esc` fecha; focus trap; `aria-modal`.
- Diálogo de confirmação destrutiva: descreve efeito (inclusive cascata) + botão de perigo; foco inicial em "Cancelar".
- Mobile: modal em tela cheia (bottom sheet).

### 4.6 Feedback (Feedback System)
| Tipo | Componente | Uso |
|------|------------|-----|
| Sucesso | Toast verde + check | "Conjunto criado", "Copiado!", "arquivo baixado" |
| Erro | Toast vermelho + alerta / validação inline | Falhas de API, clipboard indisponível, import inválido |
| Carregando | Skeleton (conteúdo) / spinner (botões) | Cargas de lista e submissões |
| Vazio | Ícone + título + CTA | "Nenhum conjunto", "Nenhuma chave", "Busca sem resultados" |
| Info | Toast neutro | "O conjunto não possui chaves" |

### 4.7 Busca (US-11)
- Input com ícone de lupa, atalho `/`, debounce 300ms, case-insensitive, termo trimado.
- Estado sem resultado: mensagem + ação de limpar.

## 5. Tokens Funcionais (básicos para dev — cores finais no UI)

| Token funcional | Referência | Observação |
|-----------------|------------|------------|
| `surface` | Fundo de telas/cards | Alto contraste para conteúdo |
| `surface-strong` | Cards/linhas elevadas | Hover, modais |
| `text-primary` | Títulos/nomes | Contraste ≥ 4.5:1 |
| `text-secondary` | Metadados/captions | Contraste ≥ 4.5:1 |
| `border` | Bordas de inputs/cards | Estados default |
| `primary` | Ações primárias | Definir com UI Designer |
| `danger` | Exclusões/erros | Ações destrutivas |
| `success` | Sucesso (Copiado!, toasts) | — |
| `warning` | Avisos (import parcial) | — |
| `skeleton` | Loading shimmer | — |

> Acessibilidade de contraste (WCAG AA): textos ≥ 4.5:1, grandes ≥ 3:1; nunca depender só de cor para estados (ícone+texto).

## 6. Acessibilidade (WCAG AA)

- Foco visível em todos os interativos; ordem de tabulação lógica.
- Navegação completa por teclado (ver atalhos em `prototypes.md` §6).
- `aria-label` em todos os botões de ícone ("Copiar valor", "Revelar valor", "Editar", "Excluir").
- Modais: focus trap, `Esc`, `role="dialog"`/`aria-modal`.
- Toasts com `aria-live="polite"` (erros `assertive`); mensagens de erro vinculadas ao campo (`aria-describedby`).
- `prefers-reduced-motion`: transições reduzem a fade (ver `prototypes.md` §4).
- Tamanhos de alvo de toque ≥ 44×44px (correção P4).

## 7. Responsividade

- Mobile: 1 coluna de cards, modal fullscreen, ações de linha sempre visíveis, busca em linha própria.
- Tablet: 2 colunas de cards; lista compacta com menu de ações.
- Desktop: 3–4 colunas de cards; lista completa com ações em hover.
- Sem scroll horizontal; conteúdo fluid no container de 1200px.

## 8. Estados por Componente (matriz consolidada)

| Componente | Estados cobertos |
|------------|------------------|
| Botões | default, hover, focus, disabled, loading, sucesso (copiar) |
| Inputs | default, hover, focus, disabled, erro, sucesso |
| Cards | default, hover, focus |
| Lista | loading (skeleton), vazio, erro, com dados |
| Modais | aberto/fechando, focus trap, Esc |
| Toasts | sucesso, erro, info, auto-dismiss |

## 9. Entregas e Responsabilidades

| Camada | Responsável | Entregável |
|--------|-------------|-----------|
| Estrutura, estados, acessibilidade, padrões de feedback | **UX Designer** (este documento) | design-system.md |
| Paleta de cores, tipografia, sombras, ícones, specs visuais | **UI Designer** | style-guide + assets |
| Implementação (Tailwind tokens, componentes) | **Frontend Dev** | `tailwind.config`, componentes |
| Validação de critérios (a11y, responsividade, feedback) | **Tester** | Testes de aceitação (US-15) |

**Nota:** tokens de UI (cores, fontes, sombras) serão consolidados pelo UI Designer seguindo esta estrutura, evitando retrabalho (mitigação R4 do backlog).
