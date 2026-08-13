# User Stories — Sistema de Gerenciamento de Chaves

**Agente:** Product Owner
**Data:** 2026-08-13
**Formato:** Como [tipo de usuário], eu quero [funcionalidade], para que [benefício/valor].

---

## Épico 1 — Gestão de Conjuntos de Chaves

### US-01 — Criar conjunto de chaves
**Como** desenvolvedor,
**eu quero** criar um conjunto de chaves,
**para que** eu possa organizar credenciais de um mesmo projeto/serviço em um único lugar.

### US-02 — Listar conjuntos de chaves
**Como** desenvolvedor,
**eu quero** visualizar todos os conjuntos criados,
**para que** eu encontre rapidamente o conjunto do projeto desejado.

### US-03 — Editar conjunto de chaves
**Como** desenvolvedor,
**eu quero** renomear um conjunto,
**para que** eu mantenha a organização atualizada quando o nome do projeto mudar.

### US-04 — Excluir conjunto de chaves
**Como** desenvolvedor,
**eu quero** excluir um conjunto,
**para que** eu remova conjuntos que não são mais necessários e mantenha o ambiente limpo.

## Épico 2 — Gestão de Chaves

### US-05 — Criar chave em um conjunto
**Como** desenvolvedor,
**eu quero** adicionar uma chave (nome e valor) a um conjunto,
**para que** eu armazene credenciais individuais de forma estruturada.

### US-06 — Listar chaves de um conjunto
**Como** desenvolvedor,
**eu quero** visualizar as chaves pertencentes a um conjunto,
**para que** eu saiba quais credenciais existem sem precisar consultar arquivos externos.

### US-07 — Editar chave
**Como** desenvolvedor,
**eu quero** alterar o nome ou o valor de uma chave,
**para que** eu atualize credenciais quando rotacionadas ou corrigidas.

### US-08 — Excluir chave
**Como** desenvolvedor,
**eu quero** remover uma chave de um conjunto,
**para que** eu elimine credenciais obsoletas ou que não devam mais existir.

## Épico 3 — Uso Rápido de Chaves

### US-09 — Copiar valor da chave para o clipboard
**Como** desenvolvedor,
**eu quero** copiar o valor de uma chave com um clique,
**para que** eu use a credencial em outras ferramentas sem erro de digitação e sem revelar o valor em tela.

### US-10 — Gerar chave aleatória para o valor
**Como** desenvolvedor,
**eu quero** gerar um valor aleatório forte para uma chave,
**para que** eu crie credenciais seguras rapidamente, sem depender de geradores externos.

### US-11 — Pesquisar chaves por nome
**Como** desenvolvedor,
**eu quero** buscar chaves pelo nome,
**para que** eu localize a credencial desejada mesmo em conjuntos grandes, sem percorrer a lista manualmente.

## Épico 4 — Importação e Exportação (.env)

### US-12 — Importar chaves de arquivo .env
**Como** tech lead,
**eu quero** importar chaves a partir de um arquivo `.env` dentro de um conjunto,
**para que** eu migre configurações já existentes sem recadastrar cada chave manualmente.

### US-13 — Exportar chaves para arquivo .env
**Como** tech lead,
**eu quero** exportar as chaves de um conjunto para um arquivo `.env`,
**para que** eu configure ambientes locais ou de terceiros rapidamente no formato padrão.

## Épico 5 — Apresentação e Feedback (UX/UI)

### US-14 — Visualização mascarada de valores
**Como** desenvolvedor,
**eu quero** que os valores das chaves apareçam mascarados por padrão com opção de revelar,
**para que** credenciais sensíveis não fiquem expostas em telas compartilhadas.

### US-15 — Interface elegante e profissional
**Como** desenvolvedor,
**eu quero** uma interface bonita, responsiva e com feedback claro (loading, sucesso e erro),
**para que** eu execute as operações com confiança e sem atritos, em qualquer dispositivo.
