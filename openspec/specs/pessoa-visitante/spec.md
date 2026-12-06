# pessoa-visitante Specification

## Purpose

Permite cadastrar pessoas sem CPF — padres e bispos visitantes — em um fluxo próprio, com vínculo a paróquia ou diocese, e orienta o usuário a usar esse fluxo apenas quando a pessoa realmente não possuir CPF.

## Requirements

### Requirement: Aviso de uso do cadastro sem CPF
O formulário de cadastro sem CPF SHALL exibir, antes dos campos, um alerta informando que esse fluxo é destinado a pessoas que não possuem CPF (padres e bispos) e que o cadastro normal deve ser usado quando a pessoa possuir CPF.

#### Scenario: Alerta visível no formulário
- **WHEN** o usuário acessa `/dashboard/pessoas/visitante/novo`
- **THEN** o formulário exibe o alerta de orientação antes dos campos

#### Scenario: Alerta desencoraja uso indevido
- **WHEN** o alerta é exibido
- **THEN** seu texto orienta o usuário a evitar cadastrar nesse fluxo pessoas que possuem CPF

### Requirement: Ponto de entrada a partir do cadastro de pessoa com CPF
O sistema SHALL exibir, abaixo do campo "CPF" do formulário `/dashboard/pessoas/novo`, um link que navega para o cadastro de pessoa sem CPF em `/dashboard/pessoas/visitante/novo`.

#### Scenario: Link exibido abaixo do campo CPF
- **WHEN** o usuário acessa `/dashboard/pessoas/novo`
- **THEN** o formulário exibe um link abaixo do campo "CPF" para o cadastro sem CPF

#### Scenario: Clique no link
- **WHEN** o usuário clica no link abaixo do campo "CPF"
- **THEN** o sistema navega para `/dashboard/pessoas/visitante/novo`

### Requirement: Campos do cadastro de pessoa sem CPF
O sistema SHALL exibir em `/dashboard/pessoas/visitante/novo` um formulário com os campos `nome` (obrigatório), `descricao` (obrigatório), `tipo` (obrigatório, com os valores `PADRE` e `BISPO`) e um campo de vínculo com paróquia ou diocese, conforme o tipo selecionado.

#### Scenario: Formulário completo
- **WHEN** o usuário acessa `/dashboard/pessoas/visitante/novo`
- **THEN** o formulário exibe os campos nome, descrição, tipo e vínculo

#### Scenario: Campos obrigatórios vazios
- **WHEN** o usuário tenta submeter o formulário sem preencher nome, descrição ou tipo
- **THEN** o formulário exibe erro de validação nos campos e não envia a requisição

### Requirement: Vínculo condicional ao tipo de pessoa visitante
O formulário SHALL listar paróquias quando o tipo for `PADRE` e dioceses quando o tipo for `BISPO`, exigindo o vínculo correspondente e enviando apenas o identificador compatível com o tipo.

#### Scenario: Tipo PADRE selecionado
- **WHEN** o usuário seleciona o tipo `PADRE`
- **THEN** o campo de vínculo lista as paróquias disponíveis
- **AND** o formulário exige a seleção de uma paróquia

#### Scenario: Tipo BISPO selecionado
- **WHEN** o usuário seleciona o tipo `BISPO`
- **THEN** o campo de vínculo lista as dioceses disponíveis
- **AND** o formulário exige a seleção de uma diocese

#### Scenario: Troca de tipo
- **WHEN** o usuário troca o tipo selecionado
- **THEN** o formulário limpa o vínculo anterior e passa a listar as opções compatíveis com o novo tipo

#### Scenario: Vínculo não informado
- **WHEN** o usuário tenta submeter o formulário sem selecionar a paróquia ou diocese exigida pelo tipo
- **THEN** o formulário exibe erro de validação no campo de vínculo e não envia a requisição

### Requirement: Rota de proxy para criação de pessoa visitante
O sistema SHALL expor `POST /api/ambrosio/pessoa-visitante` que repassa a criação para `POST {ambrosio}/pessoa-visitante`, enviando o token do cookie `token` no header `Authorization` como Bearer e o corpo com `nome`, `descricao`, `tipo` e `dioceseId` ou `paroquiaId`, refletindo o status e a mensagem retornados pela API externa.

#### Scenario: Cadastro bem-sucedido
- **WHEN** o usuário envia `POST /api/ambrosio/pessoa-visitante` com um payload válido e a API externa responde com sucesso
- **THEN** a rota responde com o status de criação e os dados da pessoa visitante

#### Scenario: Tipo ou vínculo incompatível
- **WHEN** o payload traz tipo inválido, `PADRE` sem `paroquiaId`, `BISPO` sem `dioceseId` ou o vínculo incompatível com o tipo
- **THEN** a rota responde `400` sem chamar a API externa

#### Scenario: Sem permissão de criação
- **WHEN** a API externa responde `401` ou `403` por falta de autenticação ou permissão
- **THEN** a rota repassa esse status e a mensagem de erro à interface

#### Scenario: Erro da API externa
- **WHEN** a API externa responde com outro status de erro
- **THEN** a rota repassa esse status e a mensagem de erro retornada

### Requirement: Feedback após o cadastro sem CPF
O sistema SHALL, após o cadastro bem-sucedido, exibir um toast de sucesso e redirecionar o usuário para `/dashboard/pessoas`; em caso de falha, SHALL manter o usuário no formulário com os dados preenchidos e exibir toast de erro.

#### Scenario: Cadastro realizado com sucesso
- **WHEN** o cadastro de pessoa sem CPF responde com sucesso
- **THEN** o sistema exibe toast de sucesso e navega para `/dashboard/pessoas`

#### Scenario: Falha no cadastro
- **WHEN** o cadastro responde com erro
- **THEN** o sistema exibe toast de erro com a mensagem retornada e permanece no formulário com os dados preenchidos

#### Scenario: Falha ao carregar paróquias ou dioceses
- **WHEN** a consulta de paróquias ou dioceses falha
- **THEN** o formulário informa o erro no campo de vínculo e impede a submissão até que as opções sejam carregadas

### Requirement: Listagem de pessoas com payload unificado
A listagem `/dashboard/pessoas` SHALL consumir o payload unificado da API, que distingue pessoas de pessoas visitantes pelo campo `origem`, e SHALL renderizar os dois formatos sem acessar campos exclusivos de `Pessoa` em registros `PESSOA_VISITANTE`.

#### Scenario: Pessoa com CPF na listagem
- **WHEN** a listagem recebe um registro com `origem` `PESSOA`
- **THEN** exibe a situação religiosa e o link "Ver detalhes" para a página da pessoa

#### Scenario: Pessoa visitante na listagem
- **WHEN** a listagem recebe um registro com `origem` `PESSOA_VISITANTE`
- **THEN** exibe o tipo (padre ou bispo), o vínculo com paróquia ou diocese e a identificação de pessoa sem CPF
- **AND** não acessa `situacaoReligiosa` nem exibe o link de detalhes de pessoa

#### Scenario: Busca por nome com ambos os formatos
- **WHEN** o usuário pesquisa um nome na listagem
- **THEN** a busca considera pessoas e pessoas visitantes pelo campo `nome`

#### Scenario: Registros de origens diferentes com o mesmo id
- **WHEN** a listagem recebe uma pessoa e uma pessoa visitante com o mesmo `id`
- **THEN** os dois registros são renderizados separadamente, sem chave duplicada na listagem