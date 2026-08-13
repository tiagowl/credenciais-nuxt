# ADR-006 — Geração de Valores Aleatórios (Web Crypto no Frontend)

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** A US-10 exige gerar um valor aleatório forte para o campo valor de uma chave, com tamanho e conjunto de caracteres configuráveis (padrões seguros: maiúsculas, minúsculas, números e símbolos). Não há requisito de auditoria ou histórico de geração.

**Decisão:** Gerar o valor **no frontend** usando a **Web Crypto API** (`crypto.getRandomValues`), encapsulada no composable `useRandomValue`. Sem round-trip ao backend e sem bibliotecas externas.

```ts
// composables/useRandomValue.ts
const DEFAULTS = {
  length: 32,
  chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+[]{}'
}

function gerar(opts?: Partial<typeof DEFAULTS>) {
  const len = clamp(opts?.length ?? DEFAULTS.length, 8, 128)  // faixa da US-10
  const set = opts?.chars ?? DEFAULTS.chars
  const bytes = crypto.getRandomValues(new Uint32Array(len))
  return Array.from(bytes, (b) => set[b % set.length]).join('')
}
```

**Justificativa:**
- `crypto.getRandomValues` é **CSPRNG** (seguro criptograficamente), nativo e sem custo.
- Geração local evita latência e tráfego de valor sensível na rede.
- Valores gerados nunca são logados (ADR-004) e ficam apenas no estado do formulário até o usuário salvar.

**Limitações e mitigações:**
- `b % set.length` introduz leve viés estatístico (desprezível para senhas); alternativa `rejection sampling` documentada para segurança máxima.
- Não há necessidade de geração no backend (sem requisito de auditoria); reavaliar se surgir requisito de validação server-side do valor gerado.

**Consequências:**
- **Positivas:** zero dependência, rápido, funciona offline, força configurável (8–128) alinhada aos critérios.
- **Negativas:** dependência do ambiente do navegador (Web Crypto disponível em todos os browsers modernos e em contexto seguro — localhost é seguro).
- **Reversão:** mover geração para uma API route se houver requisito de geração server-side.
