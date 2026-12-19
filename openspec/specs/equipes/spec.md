# equipes Specification

## Purpose

Capacidade de cadastro e gestão de equipes no dashboard, incluindo a seleção de catequistas com carisma de equipe durante a criação/edição e a apresentação consolidada dos catequistas escolhidos abaixo do botão de submissão.

## Requirements

### Requirement: Exibir a tabela de catequistas selecionados abaixo do botão Salvar
O sistema SHALL exibir, na página `/dashboard/equipes/novo` (e na edição de equipes que usa o mesmo formulário), uma tabela de "Catequistas selecionados" posicionada abaixo do botão "Salvar", em substituição à caixa de badges exibida anteriormente acima do botão.

#### Scenario: Página de nova equipe com catequistas selecionados
- **WHEN** o usuário acessa `/dashboard/equipes/novo` e adiciona um ou mais catequistas
- **THEN** cada catequista selecionado é exibido em uma linha da tabela "Catequistas selecionados"
- **AND** a tabela fica posicionada abaixo do botão "Salvar"

#### Scenario: Nenhum catequista selecionado
- **WHEN** o usuário acessa `/dashboard/equipes/novo` sem adicionar catequistas
- **THEN** a tabela "Catequistas selecionados" exibe uma mensagem de estado vazio informando que nenhum catequista foi selecionado

### Requirement: Exibir detalhes do catequista nas colunas da tabela
A tabela de catequistas selecionados SHALL exibir, por linha, as colunas **Nome**, **Casal**, **Carisma**, **Tipo** e **Remover**, com os valores derivados do vínculo de carisma de equipe do catequista.

#### Scenario: Colunas preenchidas com dados do catequista
- **WHEN** um catequista selecionado possui `pessoa.nome = "João Silva"`, `pessoa.casal = true`, `carisma.descricao = "Equipe de Cantores"` e `carisma.tipo = "SERVICO"`
- **THEN** a linha exibe "João Silva" na coluna Nome, "Sim" na coluna Casal, "Equipe de Cantores" na coluna Carisma e um rótulo do tipo na coluna Tipo

#### Scenario: Catequista sem estado de casal
- **WHEN** um catequista selecionado possui `pessoa.casal = false`
- **THEN** a coluna Casal exibe "Não"

#### Scenario: Rótulo legível para o tipo de carisma
- **WHEN** o catequista selecionado possui `carisma.tipo` igual a `PRIMITIVO`, `SERVICO` ou `VINCULADO`
- **THEN** a coluna Tipo exibe o rótulo correspondente em texto legível ("Primitivo", "Serviço", "Vinculado")

### Requirement: Remover catequista pela tabela selecionados
O sistema SHALL permitir remover um catequista da seleção por meio do botão "Remover" da linha correspondente na tabela de catequistas selecionados, e SHALL reabilitar esse catequista na lista de "Catequistas Disponíveis" após a remoção.

#### Scenario: Remover catequista selecionado
- **WHEN** o usuário clica no botão "Remover" da linha de um catequista selecionado
- **THEN** o catequista deixa de aparecer na tabela de catequistas selecionados
- **AND** não é mais incluído no envio de `pessoasComCarismaEquipeId` ao submeter o formulário

#### Scenario: Catequista removido volta a ser adicionável
- **WHEN** um catequista é removido da tabela de selecionados
- **THEN** o botão de adicionar desse catequista na tabela "Catequistas Disponíveis" volta a ficar habilitado

### Requirement: Preservar o envio dos catequistas selecionados no submit
O sistema SHALL continuar enviando os ids das pessoas dos catequistas selecionados (`pessoasComCarismaEquipeId`) na submissão do formulário, derivados da mesma seleção agora apresentada em tabela.

#### Scenario: Submeter formulário com catequistas selecionados
- **WHEN** o usuário seleciona catequistas e submete o formulário de criação de equipe
- **THEN** o payload da requisição inclui `pessoasComCarismaEquipeId` com os ids das pessoas dos catequistas exibidos na tabela de selecionados

#### Scenario: Manter busca e adição de catequistas disponíveis
- **WHEN** o usuário busca e adiciona catequistas pela tabela "Catequistas Disponíveis"
- **THEN** o comportamento de filtro por nome, a limitação de resultados exibidos e a adição de novos catequistas permanecem funcionais como antes da mudança


### Requirement: Listar paróquias no formulário de equipe
O formulário de criação e edição de equipe SHALL carregar `GET /api/ambrosio/paroquia` e exibir uma tabela com todas as paróquias retornadas, mostrando ao menos `descricao` e a diocese, com um controle de seleção por linha.

#### Scenario: Lista de paróquias carregada
- **WHEN** o usuário acessa `/dashboard/equipes/novo` ou abre a edição de uma equipe
- **THEN** o formulário exibe uma tabela com todas as paróquias retornadas pelo proxy

#### Scenario: Nenhuma paróquia disponível
- **WHEN** o proxy responde com uma lista vazia de paróquias
- **THEN** a tabela exibe uma mensagem de estado vazio

#### Scenario: Falha ao carregar paróquias
- **WHEN** a consulta de paróquias falha
- **THEN** o formulário exibe um aviso de erro e impede o salvamento até que a lista seja carregada

### Requirement: Exibir cidade e estado na tabela de paróquias
A tabela de paróquias do formulário e do detalhe SHALL exibir a cidade e o estado (UF) de cada paróquia, usando `endereco.cidade.nome` e `endereco.cidade.estado.sigla`; quando o endereço não estiver disponível, SHALL exibir "Não informada".

#### Scenario: Paróquia com cidade e UF
- **WHEN** uma paróquia possui `endereco.cidade.nome = "São Paulo"` e `endereco.cidade.estado.sigla = "SP"`
- **THEN** a tabela exibe "São Paulo/SP" na coluna de cidade e estado

#### Scenario: Paróquia sem cidade ou UF
- **WHEN** uma paróquia não possui cidade ou estado no endereço
- **THEN** a tabela exibe "Não informada" na coluna de cidade e estado

### Requirement: Tipografia e largura da tabela de paróquias
A tabela de paróquias SHALL usar `text-sm`, e o formulário de equipe SHALL ter largura ampliada para acomodar as colunas de paróquia, cidade/UF, diocese e seleção sem truncar os dados.

#### Scenario: Tabela com text-sm
- **WHEN** a tabela de paróquias é renderizada
- **THEN** ela usa a classe de tipografia `text-sm`

#### Scenario: Formulário ampliado
- **WHEN** o formulário de equipe é renderizado
- **THEN** o container do formulário tem largura maior que a anterior para acomodar a tabela

### Requirement: Selecionar e remover paróquias atendidas
O formulário SHALL permitir marcar e desmarcar paróquias na tabela, refletindo a seleção visualmente, e SHALL exigir ao menos uma paróquia selecionada para permitir o salvamento.

#### Scenario: Selecionar paróquia
- **WHEN** o usuário marca uma paróquia na tabela
- **THEN** a paróquia passa a fazer parte da seleção que será enviada no submit

#### Scenario: Desmarcar paróquia
- **WHEN** o usuário desmarca uma paróquia previamente selecionada
- **THEN** a paróquia deixa de fazer parte da seleção

#### Scenario: Nenhuma paróquia selecionada
- **WHEN** o usuário tenta salvar sem nenhuma paróquia marcada
- **THEN** o formulário exibe uma mensagem de validação e não envia a requisição

### Requirement: Enviar paróquias no payload de criação e edição
O submit SHALL enviar `paroquias` como array de ids numéricos das paróquias selecionadas em `POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/:id`, mantendo os demais campos existentes.

#### Scenario: Criação com paróquias selecionadas
- **WHEN** o usuário cria uma equipe com uma ou mais paróquias marcadas
- **THEN** o payload enviado inclui `paroquias` com os ids numéricos selecionados

#### Scenario: Edição com paróquias selecionadas
- **WHEN** o usuário edita uma equipe e submete a seleção atual de paróquias
- **THEN** o `PATCH` envia `paroquias` com o conjunto completo de ids selecionados

#### Scenario: Erro do backend ao salvar paróquias
- **WHEN** o backend responde `400`, `403` ou `404` por causa das paróquias enviadas
- **THEN** o formulário exibe a mensagem retornada e mantém os dados preenchidos

### Requirement: Pré-selecionar paróquias na edição
Ao abrir a edição, o formulário SHALL inicializar a seleção com os ids de `equipe.paroquias` retornados por `GET /api/ambrosio/equipe/:id`; equipes legadas sem vínculo SHALL iniciar sem seleção e exigir ao menos uma paróquia.

#### Scenario: Equipe com paróquias vinculadas
- **WHEN** o usuário abre a edição de uma equipe que possui paróquias
- **THEN** as paróquias vinculadas aparecem marcadas na tabela

#### Scenario: Equipe sem paróquias vinculadas
- **WHEN** o usuário abre a edição de uma equipe legada sem paróquias
- **THEN** nenhuma paróquia aparece marcada e o salvamento fica bloqueado até a seleção de ao menos uma

### Requirement: Exibir paróquias atendidas no detalhe da equipe
A página `/dashboard/equipes/[id]` SHALL exibir uma tabela somente leitura com as paróquias atendidas pela equipe, usando `equipe.paroquias`; quando não houver vínculos, SHALL exibir um estado vazio.

#### Scenario: Detalhe com paróquias
- **WHEN** a equipe possui paróquias vinculadas
- **THEN** a página de detalhe lista as descrições das paróquias atendidas

#### Scenario: Detalhe sem paróquias
- **WHEN** a equipe não possui paróquias vinculadas
- **THEN** a página de detalhe exibe uma mensagem de estado vazio na tabela de paróquias

### Requirement: Preservar o fluxo de catequistas
A inclusão da seleção de paróquias SHALL preservar a busca, adição e remoção de catequistas, o envio de `pessoasComCarismaEquipeId`, a tabela de catequistas selecionados abaixo do botão Salvar e, na edição, SHALL inicializar a seleção de catequistas a partir de `equipe.pessoas`.

#### Scenario: Catequistas e paróquias no mesmo submit
- **WHEN** o usuário seleciona catequistas e paróquias e submete o formulário
- **THEN** o payload inclui tanto `pessoasComCarismaEquipeId` quanto `paroquias`

#### Scenario: Tabela de catequistas selecionados mantida
- **WHEN** a tabela de paróquias é adicionada ao formulário
- **THEN** a tabela de catequistas selecionados continua posicionada abaixo do botão Salvar

#### Scenario: Edição preserva catequistas existentes
- **WHEN** o usuário abre a edição de uma equipe que possui catequistas e salva a seleção de paróquias
- **THEN** a tabela de catequistas selecionados é preenchida com os catequistas da equipe
- **AND** o `PATCH` mantém em `pessoasComCarismaEquipeId` os ids dos catequistas existentes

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

### Requirement: Filtrar equipes por paróquia e tipo na listagem
O proxy `GET /api/ambrosio/equipe` SHALL aceitar os query params `paroquiaId` e `tipoEquipeId` e SHALL repassá-los ao Ambrosio; quando nenhum filtro for informado, SHALL manter o comportamento atual de listar todas as equipes.

#### Scenario: Listagem filtrada por paróquia e tipo
- **WHEN** o proxy recebe `GET /api/ambrosio/equipe?paroquiaId=10&tipoEquipeId=1`
- **THEN** a requisição ao Ambrosio inclui os mesmos `paroquiaId` e `tipoEquipeId`

#### Scenario: Listagem sem filtros
- **WHEN** o proxy recebe `GET /api/ambrosio/equipe` sem query params
- **THEN** a requisição ao Ambrosio é feita sem filtros e retorna todas as equipes

#### Scenario: Erro na listagem filtrada
- **WHEN** o Ambrosio responde com erro para a listagem filtrada
- **THEN** o proxy repassa o status e a mensagem de erro ao cliente
