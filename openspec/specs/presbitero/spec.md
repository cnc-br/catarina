# presbitero Specification

## Purpose

Permite cadastrar, consultar, editar e excluir presbíteros sem CPF, com vínculo opcional a uma paróquia e uso restrito aos papéis administrativos.

## Requirements

### Requirement: Formulário de cadastro de presbítero
A página `/dashboard/presbiteros/novo` SHALL exibir um formulário com `nome` (obrigatório), `nomeConhecido`, `funcaoParoquial`, `dataNascimento`, `numeroTelefone`, `tipoTelefone`, `email`, `observacao` e `paroquiaId`, todos opcionais exceto `nome`.

#### Scenario: Formulário completo
- **WHEN** o usuário autorizado acessa `/dashboard/presbiteros/novo`
- **THEN** a página exibe os campos nome, nome conhecido, função paroquial, data de nascimento, telefone, tipo de telefone, e-mail, observação e paróquia

#### Scenario: Nome ausente
- **WHEN** o usuário tenta submeter o formulário sem preencher `nome`
- **THEN** o formulário exibe erro de validação no campo e não envia a requisição

### Requirement: Validação do formulário de presbítero
O formulário SHALL validar `nome` não vazio com até 100 caracteres, `nomeConhecido` até 100, `email` com formato válido e até 100 caracteres, `numeroTelefone` até 20 e `observacao` até 250, usando `FuncaoParoquialPresbiteroEnum` e `TipoTelefoneEnum` nos selects.

#### Scenario: E-mail inválido
- **WHEN** o usuário informa um e-mail sem formato válido e tenta submeter
- **THEN** o formulário exibe erro no campo de e-mail e não envia a requisição

#### Scenario: Limite de caracteres excedido
- **WHEN** o usuário informa `nome`, `nomeConhecido`, `numeroTelefone` ou `observacao` acima do limite permitido
- **THEN** o formulário exibe erro no campo correspondente e não envia a requisição

### Requirement: Payload de criação de presbítero
O formulário SHALL enviar `POST /api/ambrosio/presbitero` com apenas `nome`, `nomeConhecido`, `funcaoParoquial`, `dataNascimento`, `numeroTelefone`, `tipoTelefone`, `email`, `observacao` e `paroquiaId`, omitindo campos vazios e nunca incluindo `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao`, `cadastradoPorId` ou `atualizadoPorId`.

#### Scenario: Payload mínimo
- **WHEN** o usuário preenche somente `nome` e submete
- **THEN** a requisição envia apenas `nome` e a página segue o fluxo de sucesso

#### Scenario: Payload completo
- **WHEN** o usuário preenche os campos opcionais e seleciona uma paróquia
- **THEN** a requisição envia os campos preenchidos, converte `paroquiaId` para número e envia `dataNascimento` como string ISO

#### Scenario: Campos proibidos ausentes
- **WHEN** o formulário monta o payload de criação
- **THEN** o corpo não contém `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao` nem campos de auditoria

### Requirement: Select de paróquia do presbítero
O campo `paroquiaId` SHALL ser um combobox opcional alimentado por `GET /api/ambrosio/paroquia`, exibindo `descricao` e enviando o `id` selecionado; se a lista falhar, o formulário SHALL informar o erro sem impedir o cadastro sem paróquia.

#### Scenario: Paróquias carregadas
- **WHEN** o formulário carrega e o proxy de paróquia responde com a lista
- **THEN** o combobox permite buscar e selecionar uma paróquia pelo `descricao`

#### Scenario: Paróquia selecionada
- **WHEN** o usuário seleciona uma paróquia e submete
- **THEN** o payload inclui `paroquiaId` numérico

#### Scenario: Paróquia não informada
- **WHEN** o usuário não seleciona paróquia e submete
- **THEN** o payload omite `paroquiaId` e o cadastro é permitido

#### Scenario: Falha ao carregar paróquias
- **WHEN** a consulta de paróquias falha
- **THEN** o formulário exibe um aviso de erro, mantém o campo de paróquia indisponível e ainda permite cadastrar sem vínculo

### Requirement: Proxy autenticado de presbítero
O sistema SHALL expor `POST /api/ambrosio/presbitero` e `GET`, `PATCH` e `DELETE` em `/api/ambrosio/presbitero/[id]`, autenticados pelo cookie `token` como Bearer, repassando o corpo ao backend e devolvendo o envelope `{ server, total, page, limit, data }` nos métodos com corpo e `204` sem corpo no `DELETE`.

#### Scenario: Criação bem-sucedida
- **WHEN** o proxy recebe um `POST` válido e o backend responde `201`
- **THEN** o proxy responde `201` com o envelope contendo o presbítero criado em `data`

#### Scenario: Consulta bem-sucedida
- **WHEN** o proxy recebe `GET /api/ambrosio/presbitero/:id` e o backend responde `200`
- **THEN** o proxy responde `200` com o envelope contendo o presbítero em `data`

#### Scenario: Edição bem-sucedida
- **WHEN** o proxy recebe `PATCH /api/ambrosio/presbitero/:id` com um payload válido e o backend responde `200`
- **THEN** o proxy responde `200` com o envelope contendo o presbítero atualizado em `data`

#### Scenario: Exclusão bem-sucedida
- **WHEN** o proxy recebe `DELETE /api/ambrosio/presbitero/:id` e o backend responde `204`
- **THEN** o proxy responde `204` sem corpo

#### Scenario: Erros do backend
- **WHEN** o backend responde `400`, `401`, `403`, `404` ou `406`
- **THEN** o proxy repassa o mesmo status e a mensagem de erro retornada

### Requirement: Consulta de presbítero
A página `/dashboard/presbiteros/[id]` SHALL consultar `GET /api/ambrosio/presbitero/:id`, ler o registro de `data` e exibir nome, nome conhecido, função paroquial, data de nascimento, telefone, tipo de telefone, e-mail, observação e paróquia.

#### Scenario: Presbítero encontrado
- **WHEN** o usuário acessa `/dashboard/presbiteros/[id]` com um id válido e o backend responde `200`
- **THEN** a página exibe os dados do presbítero e as ações de editar e excluir

#### Scenario: Presbítero não encontrado
- **WHEN** o backend responde `404`
- **THEN** a página informa que o presbítero não foi encontrado e oferece retorno à listagem de pessoas

#### Scenario: Id inválido
- **WHEN** o backend responde `406` para o id da rota
- **THEN** a página exibe a mensagem de erro retornada

### Requirement: Edição de presbítero
A página de detalhe SHALL permitir editar o presbítero via `PATCH /api/ambrosio/presbitero/:id`, enviando apenas os campos alterados e `null` em `paroquiaId` quando o vínculo for removido, e atualizar a exibição com o registro retornado em `data`.

#### Scenario: Edição de campo alterado
- **WHEN** o usuário altera o nome e submete
- **THEN** a requisição `PATCH` envia somente `nome` e a página atualiza os dados com o retorno

#### Scenario: Remoção da paróquia
- **WHEN** o usuário limpa a paróquia selecionada e submete
- **THEN** a requisição `PATCH` envia `paroquiaId: null`

#### Scenario: Nenhum campo alterado
- **WHEN** o usuário submete a edição sem alterar nenhum campo
- **THEN** o sistema não envia requisição e mantém a visualização atual

### Requirement: Exclusão de presbítero
A página de detalhe SHALL permitir excluir o presbítero via `DELETE /api/ambrosio/presbitero/:id`, tratando `204` sem corpo como sucesso e redirecionando para `/dashboard/pessoas`; erros `401`, `403`, `404` e `406` SHALL ser exibidos via toast.

#### Scenario: Exclusão confirmada
- **WHEN** o usuário autorizado confirma a exclusão e o backend responde `204`
- **THEN** o sistema exibe toast de sucesso e navega para `/dashboard/pessoas`

#### Scenario: Presbítero inexistente
- **WHEN** o backend responde `404` na exclusão
- **THEN** o sistema exibe toast com a mensagem de presbítero não encontrado e mantém a página

#### Scenario: Sem permissão de exclusão
- **WHEN** o backend responde `403` na exclusão
- **THEN** o sistema exibe toast de falta de permissão e não remove o registro da tela

### Requirement: Autorização de presbítero delegada ao backend
O frontend SHALL NOT ocultar o cadastro, a edição ou a exclusão de presbítero com base no papel do usuário; as ações SHALL ser exibidas e o backend SHALL ser a fonte de verdade, com respostas `401` e `403` exibidas via toast.

#### Scenario: Ações de escrita visíveis
- **WHEN** um usuário autenticado acessa o cadastro ou o detalhe de presbítero
- **THEN** o sistema exibe o formulário e as ações de editar e excluir, sem consultar o papel localmente

#### Scenario: Cadastro bloqueado pelo backend
- **WHEN** o backend responde `403` ao tentar cadastrar um presbítero
- **THEN** o formulário exibe toast de falta de permissão e mantém os dados preenchidos

#### Scenario: Edição ou exclusão bloqueada pelo backend
- **WHEN** o backend responde `403` ao tentar editar ou excluir um presbítero
- **THEN** o sistema exibe toast de falta de permissão e mantém a página atual

### Requirement: Feedback do cadastro de presbítero
Após um `201`, o formulário SHALL exibir toast de sucesso e redirecionar para `/dashboard/pessoas`; em caso de erro, SHALL manter os dados preenchidos e exibir toast com a mensagem retornada.

#### Scenario: Cadastro realizado
- **WHEN** o cadastro de presbítero responde `201`
- **THEN** o sistema exibe toast de sucesso e navega para `/dashboard/pessoas`

#### Scenario: Falha no cadastro
- **WHEN** o cadastro responde com erro
- **THEN** o sistema exibe toast com a mensagem retornada e mantém o formulário preenchido
