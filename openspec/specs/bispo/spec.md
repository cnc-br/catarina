# bispo Specification

## Purpose

Permite cadastrar, consultar, editar e excluir bispos sem CPF, com vínculo opcional a uma diocese e uso restrito aos papéis administrativos.

## Requirements

### Requirement: Formulário de cadastro de bispo
A página `/dashboard/bispos/novo` SHALL exibir um formulário com `nome` (obrigatório), `tituloEclesial`, `dataNascimento`, `funcaoNaDiocese`, `numeroTelefone`, `tipoTelefone`, `email`, `observacao` e `dioceseId`, todos opcionais exceto `nome`.

#### Scenario: Formulário completo
- **WHEN** o usuário autorizado acessa `/dashboard/bispos/novo`
- **THEN** a página exibe os campos nome, título eclesial, data de nascimento, função na diocese, telefone, tipo de telefone, e-mail, observação e diocese

#### Scenario: Nome ausente
- **WHEN** o usuário tenta submeter o formulário sem preencher `nome`
- **THEN** o formulário exibe erro de validação no campo e não envia a requisição

### Requirement: Validação do formulário de bispo
O formulário SHALL validar `nome` não vazio com até 100 caracteres, `email` com formato válido e até 100 caracteres, `funcaoNaDiocese` até 100, `numeroTelefone` até 20 e `observacao` até 250, usando `TituloEclesialBispoEnum` e `TipoTelefoneEnum` nos selects.

#### Scenario: E-mail inválido
- **WHEN** o usuário informa um e-mail sem formato válido e tenta submeter
- **THEN** o formulário exibe erro no campo de e-mail e não envia a requisição

#### Scenario: Limite de caracteres excedido
- **WHEN** o usuário informa `nome`, `funcaoNaDiocese`, `numeroTelefone` ou `observacao` acima do limite permitido
- **THEN** o formulário exibe erro no campo correspondente e não envia a requisição

### Requirement: Payload de criação de bispo
O formulário SHALL enviar `POST /api/ambrosio/bispo` com apenas `nome`, `tituloEclesial`, `dataNascimento`, `funcaoNaDiocese`, `numeroTelefone`, `tipoTelefone`, `email`, `observacao` e `dioceseId`, omitindo campos vazios e nunca incluindo `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao`, `cadastradoPorId`, `atualizadoPorId`, `dataOrdenacaoEpiscopal` ou `dataPosseDiocese`.

#### Scenario: Payload mínimo
- **WHEN** o usuário preenche somente `nome` e submete
- **THEN** a requisição envia apenas `nome` e a página segue o fluxo de sucesso

#### Scenario: Payload completo
- **WHEN** o usuário preenche os campos opcionais e seleciona uma diocese
- **THEN** a requisição envia os campos preenchidos, converte `dioceseId` para número e envia `dataNascimento` como string ISO

#### Scenario: Campos proibidos ausentes
- **WHEN** o formulário monta o payload de criação
- **THEN** o corpo não contém `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao`, campos de auditoria nem datas não suportadas pelo backend

### Requirement: Select de diocese do bispo
O campo `dioceseId` SHALL ser um combobox opcional alimentado por `GET /api/ambrosio/diocese`, exibindo `descricao` e enviando o `id` selecionado; se a lista falhar, o formulário SHALL informar o erro sem impedir o cadastro sem diocese.

#### Scenario: Dioceses carregadas
- **WHEN** o formulário carrega e o proxy de diocese responde com a lista
- **THEN** o combobox permite buscar e selecionar uma diocese pelo `descricao`

#### Scenario: Diocese selecionada
- **WHEN** o usuário seleciona uma diocese e submete
- **THEN** o payload inclui `dioceseId` numérico

#### Scenario: Diocese não informada
- **WHEN** o usuário não seleciona diocese e submete
- **THEN** o payload omite `dioceseId` e o cadastro é permitido

#### Scenario: Falha ao carregar dioceses
- **WHEN** a consulta de dioceses falha
- **THEN** o formulário exibe um aviso de erro, mantém o campo de diocese indisponível e ainda permite cadastrar sem vínculo

### Requirement: Proxy autenticado de bispo
O sistema SHALL expor `POST /api/ambrosio/bispo` e `GET`, `PATCH` e `DELETE` em `/api/ambrosio/bispo/[id]`, autenticados pelo cookie `token` como Bearer, repassando o corpo ao backend e devolvendo o envelope `{ server, total, page, limit, data }` nos métodos com corpo e `204` sem corpo no `DELETE`.

#### Scenario: Criação bem-sucedida
- **WHEN** o proxy recebe um `POST` válido e o backend responde `201`
- **THEN** o proxy responde `201` com o envelope contendo o bispo criado em `data`

#### Scenario: Consulta bem-sucedida
- **WHEN** o proxy recebe `GET /api/ambrosio/bispo/:id` e o backend responde `200`
- **THEN** o proxy responde `200` com o envelope contendo o bispo em `data`

#### Scenario: Edição bem-sucedida
- **WHEN** o proxy recebe `PATCH /api/ambrosio/bispo/:id` com um payload válido e o backend responde `200`
- **THEN** o proxy responde `200` com o envelope contendo o bispo atualizado em `data`

#### Scenario: Exclusão bem-sucedida
- **WHEN** o proxy recebe `DELETE /api/ambrosio/bispo/:id` e o backend responde `204`
- **THEN** o proxy responde `204` sem corpo

#### Scenario: Erros do backend
- **WHEN** o backend responde `400`, `401`, `403`, `404` ou `406`
- **THEN** o proxy repassa o mesmo status e a mensagem de erro retornada

### Requirement: Consulta de bispo
A página `/dashboard/bispos/[id]` SHALL consultar `GET /api/ambrosio/bispo/:id`, ler o registro de `data` e exibir nome, título eclesial, data de nascimento, função na diocese, telefone, tipo de telefone, e-mail, observação e diocese.

#### Scenario: Bispo encontrado
- **WHEN** o usuário acessa `/dashboard/bispos/[id]` com um id válido e o backend responde `200`
- **THEN** a página exibe os dados do bispo e as ações de editar e excluir

#### Scenario: Bispo não encontrado
- **WHEN** o backend responde `404`
- **THEN** a página informa que o bispo não foi encontrado e oferece retorno à listagem de pessoas

#### Scenario: Id inválido
- **WHEN** o backend responde `406` para o id da rota
- **THEN** a página exibe a mensagem de erro retornada

### Requirement: Edição de bispo
A página de detalhe SHALL permitir editar o bispo via `PATCH /api/ambrosio/bispo/:id`, enviando apenas os campos alterados e `null` em `dioceseId` quando o vínculo for removido, e atualizar a exibição com o registro retornado em `data`.

#### Scenario: Edição de campo alterado
- **WHEN** o usuário altera o nome e submete
- **THEN** a requisição `PATCH` envia somente `nome` e a página atualiza os dados com o retorno

#### Scenario: Remoção da diocese
- **WHEN** o usuário limpa a diocese selecionada e submete
- **THEN** a requisição `PATCH` envia `dioceseId: null`

#### Scenario: Nenhum campo alterado
- **WHEN** o usuário submete a edição sem alterar nenhum campo
- **THEN** o sistema não envia requisição e mantém a visualização atual

### Requirement: Exclusão de bispo
A página de detalhe SHALL permitir excluir o bispo via `DELETE /api/ambrosio/bispo/:id`, tratando `204` sem corpo como sucesso e redirecionando para `/dashboard/pessoas`; erros `401`, `403`, `404` e `406` SHALL ser exibidos via toast.

#### Scenario: Exclusão confirmada
- **WHEN** o usuário autorizado confirma a exclusão e o backend responde `204`
- **THEN** o sistema exibe toast de sucesso e navega para `/dashboard/pessoas`

#### Scenario: Bispo inexistente
- **WHEN** o backend responde `404` na exclusão
- **THEN** o sistema exibe toast com a mensagem de bispo não encontrado e mantém a página

#### Scenario: Sem permissão de exclusão
- **WHEN** o backend responde `403` na exclusão
- **THEN** o sistema exibe toast de falta de permissão e não remove o registro da tela

### Requirement: Autorização de bispo delegada ao backend
O frontend SHALL NOT ocultar o cadastro, a edição ou a exclusão de bispo com base no papel do usuário; as ações SHALL ser exibidas e o backend SHALL ser a fonte de verdade, com respostas `401` e `403` exibidas via toast.

#### Scenario: Ações de escrita visíveis
- **WHEN** um usuário autenticado acessa o cadastro ou o detalhe de bispo
- **THEN** o sistema exibe o formulário e as ações de editar e excluir, sem consultar o papel localmente

#### Scenario: Cadastro bloqueado pelo backend
- **WHEN** o backend responde `403` ao tentar cadastrar um bispo
- **THEN** o formulário exibe toast de falta de permissão e mantém os dados preenchidos

#### Scenario: Edição ou exclusão bloqueada pelo backend
- **WHEN** o backend responde `403` ao tentar editar ou excluir um bispo
- **THEN** o sistema exibe toast de falta de permissão e mantém a página atual

### Requirement: Feedback do cadastro de bispo
Após um `201`, o formulário SHALL exibir toast de sucesso e redirecionar para `/dashboard/pessoas`; em caso de erro, SHALL manter os dados preenchidos e exibir toast com a mensagem retornada.

#### Scenario: Cadastro realizado
- **WHEN** o cadastro de bispo responde `201`
- **THEN** o sistema exibe toast de sucesso e navega para `/dashboard/pessoas`

#### Scenario: Falha no cadastro
- **WHEN** o cadastro responde com erro
- **THEN** o sistema exibe toast com a mensagem retornada e mantém o formulário preenchido
