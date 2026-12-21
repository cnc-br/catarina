# comunidade/equipe-que-leva Specification

## Purpose

Permite definir, editar e consultar no Catarina a equipe de catequistas que leva a comunidade, mantendo esse conceito separado dos catequistas eleitos pela própria comunidade e do histórico de equipe por etapa.

## Requirements

### Requirement: Repassar equipeId nos proxies de comunidade

Os proxies `POST /api/ambrosio/comunidade` e `PATCH /api/ambrosio/comunidade/{comunidadeId}` SHALL repassar `equipeId` ao Ambrosio quando o campo estiver presente no corpo recebido, incluindo o valor `null`; quando o campo estiver ausente, SHALL NOT incluí-lo no corpo enviado.

#### Scenario: Criação com equipeId
- **WHEN** o proxy de criação recebe um corpo com `equipeId` inteiro positivo
- **THEN** o corpo enviado ao Ambrosio inclui `equipeId` com esse valor

#### Scenario: Edição limpando a equipe
- **WHEN** o proxy de edição recebe um corpo com `equipeId: null`
- **THEN** o corpo enviado ao Ambrosio inclui `equipeId` com valor `null`

#### Scenario: Edição sem equipeId
- **WHEN** o proxy de edição recebe um corpo sem a propriedade `equipeId`
- **THEN** o corpo enviado ao Ambrosio não contém `equipeId`

### Requirement: Selecionar a equipe que leva a comunidade no formulário

O formulário de comunidade, na criação e na edição, SHALL exibir o campo "Equipe que leva a comunidade" com as equipes da paróquia da comunidade e uma opção "Sem equipe". As equipes SHALL ser carregadas de `GET /api/ambrosio/equipe?paroquiaId=<paroquiaId>&tipoEquipeId=1`.

#### Scenario: Formulário com equipes disponíveis
- **WHEN** o usuário abre o formulário de uma comunidade cuja paróquia possui equipes do tipo `1`
- **THEN** o campo "Equipe que leva a comunidade" lista as equipes retornadas pela API e a opção "Sem equipe"

#### Scenario: Formulário sem equipes disponíveis
- **WHEN** a API retorna lista vazia para a paróquia
- **THEN** o campo exibe um estado vazio e a opção "Sem equipe" permanece selecionável

#### Scenario: Falha ao carregar equipes
- **WHEN** a consulta de equipes falha
- **THEN** o formulário exibe um aviso de erro no campo e mantém o restante do formulário utilizável

### Requirement: Definir, trocar e limpar a equipe no salvamento

O formulário SHALL enviar `equipeId` com o id da equipe selecionada ao salvar, SHALL enviar `equipeId: null` quando o usuário selecionar "Sem equipe" e SHALL omitir o campo quando a seleção não for alterada na edição.

#### Scenario: Criação com equipe selecionada
- **WHEN** o usuário cria uma comunidade escolhendo uma equipe
- **THEN** o `POST /api/ambrosio/comunidade` inclui `equipeId` com o id da equipe escolhida

#### Scenario: Criação sem equipe
- **WHEN** o usuário cria uma comunidade mantendo "Sem equipe"
- **THEN** o `POST /api/ambrosio/comunidade` não inclui `equipeId` e a comunidade é criada sem equipe

#### Scenario: Edição trocando a equipe
- **WHEN** o usuário altera a equipe de uma comunidade que já possui equipe
- **THEN** o `PATCH /api/ambrosio/comunidade/{comunidadeId}` inclui `equipeId` com o novo id

#### Scenario: Edição limpando a equipe
- **WHEN** o usuário seleciona "Sem equipe" em uma comunidade que possui equipe
- **THEN** o `PATCH /api/ambrosio/comunidade/{comunidadeId}` inclui `equipeId: null`

#### Scenario: Edição preservando a equipe
- **WHEN** o usuário salva a edição sem alterar o campo de equipe
- **THEN** o `PATCH /api/ambrosio/comunidade/{comunidadeId}` não inclui `equipeId` e a equipe atual é preservada

### Requirement: Pré-preencher a equipe atual na edição

Ao abrir a edição, o formulário SHALL pré-selecionar a equipe atual da comunidade a partir de `equipeQueLevaComunidade?.id`, exibindo "Sem equipe" quando a comunidade não tiver equipe definida.

#### Scenario: Comunidade com equipe definida
- **WHEN** o usuário abre a edição de uma comunidade cujo `equipeQueLevaComunidade` está preenchido
- **THEN** a equipe atual aparece selecionada no campo

#### Scenario: Comunidade sem equipe definida
- **WHEN** o usuário abre a edição de uma comunidade com `equipeQueLevaComunidade` nulo
- **THEN** o campo exibe "Sem equipe" como seleção inicial

#### Scenario: Equipe atual fora da listagem filtrada
- **WHEN** a equipe atual da comunidade não é retornada pela listagem filtrada da paróquia
- **THEN** a equipe atual continua exibida e selecionada no campo, sem ser perdida ao salvar

### Requirement: Tratar erros de equipeId sem salvar estado incorreto

O formulário SHALL exibir feedback específico quando o salvamento falhar por causa de `equipeId`: `400` como validação do campo, `403` como falta de permissão ou escopo e `404` como equipe inexistente, mantendo os dados digitados e a seleção atual sem indicar sucesso.

#### Scenario: EquipeId inválido
- **WHEN** o backend responde `400` para a requisição com `equipeId`
- **THEN** o formulário exibe a mensagem de validação do campo e não fecha nem redireciona

#### Scenario: Sem permissão ou fora do escopo
- **WHEN** o backend responde `403` para a requisição com `equipeId`
- **THEN** o formulário exibe mensagem de falta de permissão ou escopo e mantém os dados preenchidos

#### Scenario: Equipe inexistente
- **WHEN** o backend responde `404` para a requisição com `equipeId`
- **THEN** o formulário exibe mensagem informando que a equipe não existe e mantém a comunidade sem alteração

### Requirement: Exibir a equipe que leva a comunidade no detalhe

A página de detalhe da comunidade SHALL exibir a equipe que leva a comunidade a partir de `equipeQueLevaComunidade`, usando a `descricao` da equipe, e SHALL exibir "Sem equipe definida" quando o valor for nulo, sem erro de renderização.

#### Scenario: Detalhe com equipe definida
- **WHEN** a comunidade possui `equipeQueLevaComunidade` preenchido
- **THEN** o detalhe exibe a descrição da equipe como "Equipe que leva a comunidade"

#### Scenario: Detalhe sem equipe definida
- **WHEN** a comunidade possui `equipeQueLevaComunidade` nulo
- **THEN** o detalhe exibe "Sem equipe definida" no campo da equipe que leva a comunidade

#### Scenario: Carismas separados da equipe que leva
- **WHEN** a comunidade possui carismas e equipe que leva a comunidade
- **THEN** os carismas/catequistas eleitos pela comunidade aparecem em uma seção distinta da equipe que leva a comunidade

### Requirement: Exibir a equipe que leva a comunidade na listagem

A listagem de comunidades SHALL exibir, para cada comunidade, a equipe que leva a comunidade a partir de `equipeQueLevaComunidade`, e SHALL exibir "Sem equipe definida" quando o valor for nulo.

#### Scenario: Listagem com equipe definida
- **WHEN** a listagem carrega comunidades com `equipeQueLevaComunidade` preenchido
- **THEN** cada linha exibe a descrição da equipe que leva a comunidade

#### Scenario: Listagem com equipe nula
- **WHEN** a listagem carrega comunidades com `equipeQueLevaComunidade` nulo
- **THEN** cada linha exibe "Sem equipe definida" sem erro de renderização

### Requirement: Usar a terminologia Equipe que leva a comunidade

A interface SHALL nomear `equipeQueLevaComunidade` como "Equipe que leva a comunidade" e SHALL NOT chamá-la de "catequistas da comunidade" nem de "responsáveis da comunidade".

#### Scenario: Rótulo no formulário
- **WHEN** o formulário de comunidade exibe o campo de equipe
- **THEN** o rótulo é "Equipe que leva a comunidade"

#### Scenario: Textos de exibição
- **WHEN** o detalhe ou a listagem exibem a equipe da comunidade
- **THEN** o texto usa "Equipe que leva a comunidade" ou "Sem equipe definida", sem os termos "catequistas da comunidade" ou "responsáveis da comunidade"
