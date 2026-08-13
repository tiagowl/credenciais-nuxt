# ADR-004 — Tratamento de Valores Sensíveis (máscara e não-log)

**Status:** Aceito
**Data:** 2026-08-13
**Contexto:** O Product Owner definiu que os valores das chaves são **dados sensíveis** (RNF6): mascarados por padrão na UI (RF9/US-14), validação no backend (RNF3/RNF6) e **evitar logs de valores em claro**. A criptografia em repouso ficou como decisão do Arquiteto (R4).

**Decisão:**
1. **Não criptografar valores em repouso no MVP** (proteção lógica: máscara + não-log + acesso local). Criptografia fica no backlog (fora de escopo, ver `requirements.md` §10).
2. **Máscara por padrão na exibição** (US-14): valores renderizados como `••••••••`; toggle individual de revelar; valor vazio exibe "(sem valor)".
3. **Nunca logar valores em claro** — proibido `console.log`/logs de `valor` em controllers, services e parsers. Logar apenas nome, ids e códigos de erro.
4. **Validação sempre no backend** (RNF6): schemas validam entradas; máscara no frontend é camada de UX, nunca de segurança.
5. **Clipboard:** cópia só por ação explícita do usuário (US-09); sem persistir valores em estado global por mais tempo que o necessário.

**Como garantir na prática:**
- Code review obrigatório: procurar `console.log` com `valor`.
- Parser `.env`: nunca registrar linhas de valor em logs de erro (apenas linha/nome + motivo).
- Exportação `.env`: valor é retornado apenas ao consumidor autorizado (GET autenticado pelo próprio host) em resposta dedicada (`exportar.ts`).

**Consequências:**
- **Positivas:** menor superfície de exposição em telas compartilhadas/logs; MVP mais simples sem gestão de chaves de criptografia; zero impacto de performance.
- **Negativas:** dados persistidos em texto claro no SQLite local (risco aceito para uso pessoal, mitigado por não-log e máscara; reavaliar com autenticação futura).
- **Reversão:** adicionar criptografia em repouso (ex.: AES-GCM com chave fora do banco) sem alterar contratos de API.
