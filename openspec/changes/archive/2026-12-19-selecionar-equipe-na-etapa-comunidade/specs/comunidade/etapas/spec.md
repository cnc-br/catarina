# Spec Delta

## ADDED Requirements

### Requirement: Listar equipes da paróquia no dialog de etapa
O dialog "Passar Comunidade de Etapa" SHALL carregar as equipes da paróquia da comunidade por meio de `GET /api/ambrosio/equipe?paroquiaId=<paroquiaId>&tipoEquipeId=1` e SHALL exibir uma listagem com seleção única de equipe.

#### Scenario: Listagem carregada com os filtros da comunidade
- **WHEN** o usuário abre o dialog de uma comunidade cuja paróquia possui equipes do tipo `1`
- **THEN** o dialog exibe as equipes retornadas pela API

#### Scenario: Nenhuma equipe encontrada
- **WHEN** a API retorna uma lista vazia para a paróquia e o tipo informados
- **THEN** o dialog exibe um estado vazio informando que não há equipes disponíveis

#### Scenario: Falha ao carregar equipes
- **WHEN** a consulta de equipes falha
- **THEN** o dialog exibe uma mensagem de erro e permite salvar a etapa sem equipe

### Requirement: Selecionar uma equipe na passagem de etapa
O dialog SHALL permitir selecionar no máximo uma equipe da listagem e SHALL enviar o `equipeId` selecionado no salvamento da etapa; quando nenhuma equipe for selecionada, o campo `equipeId` SHALL NOT ser enviado.

#### Scenario: Nova etapa com equipe selecionada
- **WHEN** o usuário seleciona uma equipe e salva uma nova etapa
- **THEN** o corpo do `POST /api/ambrosio/comunidade/{comunidadeId}/etapa` inclui `equipeId` com o id da equipe selecionada

#### Scenario: Edição de etapa com equipe selecionada
- **WHEN** o usuário seleciona uma equipe e salva a edição de uma etapa
- **THEN** o corpo do `PATCH /api/ambrosio/comunidade/{comunidadeId}/etapa/{etapaComunidadeId}` inclui `equipeId` com o id da equipe selecionada

#### Scenario: Etapa salva sem equipe
- **WHEN** o usuário salva a etapa sem selecionar uma equipe
- **THEN** o payload não contém `equipeId` e o salvamento segue o comportamento atual

#### Scenario: Troca de equipe selecionada
- **WHEN** o usuário seleciona uma equipe diferente na listagem
- **THEN** apenas a última equipe selecionada é enviada como `equipeId`

### Requirement: Pré-selecionar a equipe na edição da etapa
Ao abrir a edição de uma etapa que já possui equipe vinculada, o dialog SHALL pré-selecionar essa equipe na listagem a partir de `etapa.equipe.id`.

#### Scenario: Etapa com equipe vinculada
- **WHEN** o usuário abre a edição de uma etapa cujo `equipe` está preenchido
- **THEN** a equipe vinculada aparece selecionada na listagem

#### Scenario: Etapa sem equipe vinculada
- **WHEN** o usuário abre a edição de uma etapa sem equipe
- **THEN** nenhuma equipe aparece selecionada

### Requirement: Repassar equipeId ao Ambrosio no salvamento da etapa
Os proxies `POST /api/ambrosio/comunidade/{comunidadeId}/etapa` e `PATCH /api/ambrosio/comunidade/{comunidadeId}/etapa/{etapaComunidadeId}` SHALL repassar `equipeId` ao Ambrosio quando ele estiver presente no corpo recebido.

#### Scenario: Proxy de criação repassa equipeId
- **WHEN** o proxy de criação recebe um corpo com `equipeId`
- **THEN** o corpo enviado ao Ambrosio inclui `equipeId`

#### Scenario: Proxy de edição repassa equipeId
- **WHEN** o proxy de edição recebe um corpo com `equipeId`
- **THEN** o corpo enviado ao Ambrosio inclui `equipeId`

### Requirement: Exibir equipe e catequistas na tabela de etapas
A tabela de etapas da comunidade SHALL exibir, na coluna "Catequistas", a equipe vinculada à etapa e os nomes dos catequistas dessa equipe; quando a etapa não tiver equipe, SHALL exibir "Não informado".

#### Scenario: Etapa com equipe vinculada
- **WHEN** a etapa possui `equipe` com catequistas
- **THEN** a coluna "Catequistas" exibe a descrição da equipe e os nomes dos catequistas

#### Scenario: Etapa sem equipe vinculada
- **WHEN** a etapa não possui `equipe`
- **THEN** a coluna "Catequistas" exibe "Não informado"
