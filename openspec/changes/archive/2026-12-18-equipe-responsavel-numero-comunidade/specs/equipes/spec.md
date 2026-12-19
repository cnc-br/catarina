# Spec Delta

## ADDED Requirements

### Requirement: Não enviar descrição no payload de equipe
O formulário de criação e edição de equipe SHALL deixar de montar e enviar o campo `descricao`; o `POST /api/ambrosio/equipe` e o `PATCH /api/ambrosio/equipe/:id` SHALL enviar `tipoEquipeId`, `observacao`, `responsavelId`, `numeroEquipeNaComunidade`, `pessoas` e `paroquias`, e SHALL NOT enviar `descricao`.

#### Scenario: Criação sem descrição
- **WHEN** o usuário submete o formulário de nova equipe
- **THEN** o corpo da requisição não contém `descricao`

#### Scenario: Edição sem descrição
- **WHEN** o usuário submete a edição de uma equipe
- **THEN** o corpo do `PATCH` não contém `descricao`

### Requirement: Selecionar o responsável da equipe
O formulário SHALL permitir escolher um responsável entre as pessoas selecionadas como catequistas da equipe e SHALL exigir um responsável para permitir o salvamento, enviando o id escolhido como `responsavelId`.

#### Scenario: Responsável escolhido entre as pessoas da equipe
- **WHEN** o usuário seleciona catequistas e escolhe um deles como responsável
- **THEN** o payload inclui `responsavelId` com o id da pessoa escolhida

#### Scenario: Salvar sem responsável
- **WHEN** o usuário tenta salvar sem escolher um responsável
- **THEN** o formulário exibe uma mensagem de validação e não envia a requisição

#### Scenario: Responsável removido da seleção de catequistas
- **WHEN** o usuário remove da seleção o catequista que estava escolhido como responsável
- **THEN** a escolha de responsável é limpa e o salvamento fica bloqueado até a seleção de um novo responsável

### Requirement: Informar o número da equipe na comunidade
O formulário SHALL exibir um campo numérico para `numeroEquipeNaComunidade`, iniciando em `1` na criação, e SHALL enviá-lo no payload apenas quando for um inteiro positivo.

#### Scenario: Número padrão na criação
- **WHEN** o usuário abre o formulário de nova equipe
- **THEN** o campo de número da equipe na comunidade inicia com o valor `1`

#### Scenario: Número informado no payload
- **WHEN** o usuário informa um inteiro positivo no campo de número da equipe
- **THEN** o payload inclui `numeroEquipeNaComunidade` com esse valor

#### Scenario: Número inválido
- **WHEN** o usuário informa um valor não inteiro ou menor que `1`
- **THEN** o formulário exibe uma mensagem de validação e não envia a requisição

### Requirement: Enviar responsável e número no payload de criação e edição
O submit SHALL enviar `responsavelId` (obrigatório) e `numeroEquipeNaComunidade` (opcional) em `POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/:id`, mantendo os demais campos existentes.

#### Scenario: Criação com responsável e número
- **WHEN** o usuário cria uma equipe com responsável e número informados
- **THEN** o payload inclui `responsavelId` e `numeroEquipeNaComunidade`

#### Scenario: Edição com responsável e número
- **WHEN** o usuário edita uma equipe e submete a seleção atual
- **THEN** o `PATCH` inclui `responsavelId` e `numeroEquipeNaComunidade`

### Requirement: Pré-selecionar responsável e número na edição
Ao abrir a edição, o formulário SHALL inicializar o responsável e o número da equipe a partir de `responsavelId` e `numeroEquipeNaComunidade` retornados por `GET /api/ambrosio/equipe/:id`.

#### Scenario: Equipe com responsável e número
- **WHEN** o usuário abre a edição de uma equipe que possui `responsavelId` e `numeroEquipeNaComunidade`
- **THEN** o responsável aparece selecionado e o campo de número exibe o valor retornado

#### Scenario: Equipe sem número informado
- **WHEN** o usuário abre a edição de uma equipe sem `numeroEquipeNaComunidade`
- **THEN** o campo de número inicia com `1`

### Requirement: Exibir descrição gerada, responsável e número da equipe
A listagem e o detalhe da equipe SHALL exibir a `descricao` gerada pelo sistema, o responsável e o `numeroEquipeNaComunidade` retornados pela API, sem que o front monte a descrição.

#### Scenario: Listagem exibe dados da equipe
- **WHEN** a listagem de equipes é carregada
- **THEN** cada linha exibe a descrição gerada, o responsável e o número da equipe na comunidade

#### Scenario: Detalhe exibe dados da equipe
- **WHEN** o usuário abre o detalhe de uma equipe
- **THEN** a página exibe a descrição gerada, o responsável e o número da equipe na comunidade

### Requirement: Tratar erros de validação do responsável e do número
O formulário SHALL exibir a mensagem retornada pelo backend e manter os dados preenchidos quando o salvamento falhar por causa do responsável ou do número da equipe.

#### Scenario: Responsável inválido
- **WHEN** o backend responde `400`, `403` ou `404` por causa do responsável enviado
- **THEN** o formulário exibe a mensagem retornada e mantém os dados preenchidos

#### Scenario: Número inválido rejeitado pelo backend
- **WHEN** o backend responde `400` por causa de `numeroEquipeNaComunidade`
- **THEN** o formulário exibe a mensagem retornada e mantém os dados preenchidos
