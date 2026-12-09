# pessoa-listagem Specification

## Purpose

Exibe a listagem unificada de pessoas, bispos e presbíteros, distinguindo a origem de cada registro e encaminhando para o detalhe correto.

## Requirements

### Requirement: Consumo da listagem unificada
A página `/dashboard/pessoas` SHALL consumir `GET /api/ambrosio/pessoa` e ler os registros do array `data`, exibindo a contagem de registros e uma mensagem de erro quando a requisição falhar.

#### Scenario: Listagem carregada
- **WHEN** o proxy responde com `{ data: [...], total, page, limit }`
- **THEN** a página renderiza os registros de `data` e informa o total de pessoas

#### Scenario: Falha na listagem
- **WHEN** a requisição falha ou a resposta não contém um array em `data`
- **THEN** a página não quebra e exibe a listagem vazia ou a mensagem de acesso não autorizado

### Requirement: Renderização por origem
A listagem SHALL renderizar registros com `origem` `PESSOA`, `BISPO` e `PRESBITERO`, acessando somente os campos existentes em cada formato e identificando bispos e presbíteros como cadastros sem CPF.

#### Scenario: Registro de pessoa
- **WHEN** o registro tem `origem` `PESSOA`
- **THEN** a listagem exibe o nome, o conhecido por e a situação religiosa

#### Scenario: Registro de bispo
- **WHEN** o registro tem `origem` `BISPO`
- **THEN** a listagem exibe o nome, o título eclesial, a diocese quando houver e a identificação "Sem CPF"

#### Scenario: Registro de presbítero
- **WHEN** o registro tem `origem` `PRESBITERO`
- **THEN** a listagem exibe o nome, a função paroquial, a paróquia quando houver e a identificação "Sem CPF"

### Requirement: Navegação por origem
Cada registro da listagem SHALL oferecer um link de detalhe compatível com sua origem: `PESSOA` para `/dashboard/pessoas/:id`, `BISPO` para `/dashboard/bispos/:id` e `PRESBITERO` para `/dashboard/presbiteros/:id`.

#### Scenario: Detalhe de pessoa
- **WHEN** o usuário aciona o detalhe de um registro `PESSOA`
- **THEN** o sistema navega para `/dashboard/pessoas/:id`

#### Scenario: Detalhe de bispo
- **WHEN** o usuário aciona o detalhe de um registro `BISPO`
- **THEN** o sistema navega para `/dashboard/bispos/:id`

#### Scenario: Detalhe de presbítero
- **WHEN** o usuário aciona o detalhe de um registro `PRESBITERO`
- **THEN** o sistema navega para `/dashboard/presbiteros/:id`

### Requirement: Busca por nome na listagem
A listagem SHALL filtrar os registros de todas as origens pelo campo `nome`, ignorando acentos e maiúsculas/minúsculas.

#### Scenario: Busca com resultado
- **WHEN** o usuário digita parte do nome de uma pessoa, bispo ou presbítero
- **THEN** a listagem exibe somente os registros cujo `nome` corresponde à busca

#### Scenario: Busca sem resultado
- **WHEN** o usuário digita um termo que não corresponde a nenhum registro
- **THEN** a listagem informa que não há registros e mantém a tabela vazia

### Requirement: Chave estável por origem
A listagem SHALL usar a chave `${origem}-${id}` em cada linha, permitindo que registros de origens diferentes com o mesmo `id` sejam renderizados sem colisão.

#### Scenario: Ids coincidentes
- **WHEN** a listagem recebe um registro `PESSOA` e um registro `BISPO` com o mesmo `id`
- **THEN** os dois são renderizados separadamente, sem erro de chave duplicada

#### Scenario: Clero projetado a partir de pessoa
- **WHEN** o backend envia um registro apenas como `PESSOA` porque o clero foi projetado a partir de uma pessoa
- **THEN** a listagem o trata como pessoa e não duplica a linha como `BISPO` ou `PRESBITERO`
