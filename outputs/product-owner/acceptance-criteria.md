# Critérios de Aceitação — Sistema de Gerenciamento de Chaves

**Agente:** Product Owner
**Data:** 2026-08-13
**Referência:** User stories em `user-stories.md`.

> Critérios comuns a todas as US: dados validados no backend via schemas (RNF3); respostas padronizadas (JSON); feedback de loading/erro/sucesso na UI; visual responsivo e profissional.

---

## US-01 — Criar conjunto de chaves

**Cenário de sucesso**
- Dado um usuário na página de conjuntos, quando ele informa um nome válido e confirma, então o conjunto é salvo, aparece na listagem e uma mensagem de sucesso é exibida.

**Validações**
- Nome é obrigatório (não pode ser vazio ou apenas espaços).
- Nome deve ter entre 1 e 100 caracteres.
- Nome não pode ser duplicado (comparação case-insensitive).
- Requisição inválida retorna `400` com mensagem clara.

**Casos extremos**
- Nome com acentos/emoji/caracteres especiais: aceito e tratado corretamente.
- Nome com 101+ caracteres: rejeitado com `400`.
- Erro de banco de dados: retorna `500` e a UI exibe mensagem amigável, sem dados perdidos.

## US-02 — Listar conjuntos de chaves

**Cenário de sucesso**
- Dado um usuário acessando a home, quando a página carrega, então todos os conjuntos são exibidos ordenados (ex.: por nome) com a contagem de chaves de cada um.

**Casos extremos**
- Nenhum conjunto existente: exibe estado vazio com CTA para criar o primeiro conjunto.
- Falha de carregamento: exibe estado de erro com botão de "tentar novamente".

## US-03 — Editar conjunto de chaves

**Cenário de sucesso**
- Dado um conjunto existente, quando o usuário altera o nome para um válido e salva, então o nome é atualizado na listagem e mensagem de sucesso é exibida.

**Validações**
- Mesmas regras de nome da US-01 (obrigatório, 1–100, sem duplicidade com outro conjunto).

**Casos extremos**
- Conjunto não encontrado (excluído por outra aba): retorna `404` com mensagem clara.
- Usuário cancela a edição: nenhuma alteração é persistida.

## US-04 — Excluir conjunto de chaves

**Cenário de sucesso**
- Dado um conjunto existente, quando o usuário confirma a exclusão, então o conjunto e suas chaves são removidos e o usuário é notificado.

**Casos extremos**
- Confirmação obrigatória: exige diálogo de confirmação antes de excluir (previne exclusão acidental).
- Conjunto com chaves: exclusão em cascata é esperada e comunicada no diálogo.
- Conjunto não encontrado: retorna `404` e a listagem é atualizada.

## US-05 — Criar chave em um conjunto

**Cenário de sucesso**
- Dado um conjunto selecionado, quando o usuário informa nome e valor válidos e salva, então a chave é adicionada à lista do conjunto.

**Validações**
- Nome obrigatório, 1–100 caracteres.
- Nome único dentro do mesmo conjunto (case-insensitive); chaves iguais em conjuntos diferentes são permitidas.
- Valor pode ser vazio (chave criada só com nome) ou ter qualquer tamanho permitido pelo banco.
- Requisição inválida retorna `400`; dados persistidos apenas após validação no backend.

**Casos extremos**
- Nome duplicado no conjunto: rejeitado com `400` e mensagem específica.
- Conjunto inexistente: retorna `404`.

## US-06 — Listar chaves de um conjunto

**Cenário de sucesso**
- Dado um conjunto aberto, quando as chaves carregam, então cada chave é exibida com nome, valor mascarado (RF9) e ações (editar, excluir, copiar).

**Casos extremos**
- Conjunto sem chaves: estado vazio com CTA "adicionar primeira chave".
- Erro de carregamento: estado de erro com retry.

## US-07 — Editar chave

**Cenário de sucesso**
- Dado uma chave existente, quando o usuário altera nome/valor e salva, então os dados são atualizados na lista.

**Validações**
- Mesmas regras da US-05 para nome (obrigatório, 1–100, sem duplicidade no conjunto).
- Se o nome não mudar, a edição é aceita normalmente.

**Casos extremos**
- Chave não encontrada: retorna `404`.
- Alteração de nome para um já existente no conjunto: rejeitado com `400`.

## US-08 — Excluir chave

**Cenário de sucesso**
- Dado uma chave existente, quando o usuário confirma a exclusão, então a chave é removida do conjunto.

**Casos extremos**
- Confirmação obrigatória (evita exclusão acidental).
- Chave não encontrada: retorna `404` e a lista é atualizada.

## US-09 — Copiar valor da chave para o clipboard

**Cenário de sucesso**
- Dado uma chave na lista, quando o usuário clica em "copiar", então o valor é copiado para a área de transferência e um feedback visual (ex.: "Copiado!") é exibido por alguns segundos.

**Casos extremos**
- Clipboard não disponível (permissão negada/navegador restrito): feedback de erro amigável.
- Valor vazio: ainda copia string vazia ou exibe aviso "sem valor".
- Duplo clique rápido: não deve causar erro ou copiar valores errados.

## US-10 — Gerar chave aleatória para o valor

**Cenário de sucesso**
- Dado o formulário de criação/edição de chave, quando o usuário clica em "gerar aleatório", então o campo valor é preenchido com um valor aleatório forte, com tamanho e conjunto de caracteres configuráveis (padrões seguros).

**Validações**
- Valor gerado deve conter caracteres variados (maiúsculas, minúsculas, números e símbolos) por padrão.
- Usuário pode editar o valor gerado antes de salvar.

**Casos extremos**
- Geração com tamanho mínimo configurado (ex.: 8) e máximo (ex.: 128): valores fora do intervalo são tratados no frontend.
- O valor gerado nunca deve ser logado.

## US-11 — Pesquisar chaves por nome

**Cenário de sucesso**
- Dado um conjunto (ou tela de chaves), quando o usuário digita um termo, então a lista filtra por correspondência parcial no nome, case-insensitive, com debounce.

**Casos extremos**
- Busca sem resultados: estado vazio com mensagem "nenhuma chave encontrada".
- Busca com espaços extras: termo é trimado antes da busca.
- Busca global vs. por conjunto: escopo definido pela tela em uso.

## US-12 — Importar chaves de arquivo .env

**Cenário de sucesso**
- Dado um conjunto selecionado, quando o usuário envia um arquivo `.env` válido, então cada linha `NOME=valor` vira uma chave no conjunto e um resumo da importação é exibido (ex.: "X chaves importadas").

**Validações**
- Somente arquivos `.env`/texto são aceitos.
- Linhas `NOME=valor` válidas são importadas; comentários (`#`) e linhas vazias são ignorados.
- Formato inválido em uma linha: linha ignorada e listada como "não importada" no resumo.
- Duplicidade de nome dentro do conjunto: decidir sobrescrever ou ignorar — a escolha deve ser informada no resumo (padrão: ignorar duplicados).

**Casos extremos**
- Arquivo vazio: nenhuma chave importada, resumo informa "0 chaves".
- Arquivo com encoding não UTF-8: tenta decodificar; falha exibida claramente.
- Conjunto inexistente: retorna `404`.

## US-13 — Exportar chaves para arquivo .env

**Cenário de sucesso**
- Dado um conjunto, quando o usuário clica em "exportar .env", então o navegador baixa um arquivo `.env` com todas as chaves no formato `NOME=valor`, uma por linha.

**Validações**
- Valores com caracteres especiais/quebras de linha: devidamente escapados no formato `.env`.
- Ordenação: por nome, para arquivos determinísticos.

**Casos extremos**
- Conjunto sem chaves: gera arquivo vazio com aviso na UI ("conjunto não possui chaves").
- Nomes de arquivo: padrão `<nome-do-conjunto>.env`, sanitizado.

## US-14 — Visualização mascarada de valores

**Cenário de sucesso**
- Dado a lista de chaves, quando a página carrega, então todos os valores aparecem mascarados (ex.: `••••••••`) e o usuário pode revelar individualmente com um toggle.

**Casos extremos**
- Valor vazio: exibido como "sem valor" (não mascarado).
- Múltiplas chaves reveladas: cada uma com toggle independente; máscara reaplicada ao sair da página.

## US-15 — Interface elegante e profissional

**Cenário de sucesso**
- Dado o sistema em uso, quando o usuário navega pelas telas, então a interface é consistente, responsiva (desktop/mobile/tablet), acessível e com feedback claro em todas as operações.

**Casos extremos**
- Operações lentas: skeleton/loading visível.
- Erros de rede/API: mensagem amigável + opção de retry.
- Navegação por teclado e leitores de tela: elementos focáveis e com rótulos (WCAG AA).

---

## Matriz de Rastreabilidade

| US | Funcionalidade (F) | Requisito Funcional (RF) |
|----|--------------------|--------------------------|
| US-01 a US-04 | F1 | RF1 |
| US-05 a US-08 | F2 | RF2, RF3, RF10 |
| US-09 | F3 | RF4 |
| US-10 | F4 | RF5 |
| US-12 | F5 | RF6 |
| US-13 | F6 | RF7 |
| US-11 | F7 | RF8 |
| US-14 | — | RF9 |
| US-15 | — | RNF4, RNF6 |
