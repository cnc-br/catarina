# comunidade/etapas Specification

## Purpose

Gerencia a passagem de etapa de uma comunidade pelo dashboard, definindo quais informações são coletadas no dialog "Passar Comunidade de Etapa" e enviadas à API para persistência.

## Requirements

### Requirement: Passar Comunidade de Etapa não coleta data final da etapa
O sistema SHALL exibir no dialog "Passar Comunidade de Etapa" os campos de etapa, local da convivência, data da convivência (`dataInicio`) e observação, e SHALL NOT exibir ou permitir informar a data final da etapa (`dataFim`).

#### Scenario: Criar uma nova etapa de comunidade sem data final
- **WHEN** o usuário abre o dialog "Passar Comunidade de Etapa" para registrar uma nova etapa
- **THEN** não existe campo "Data final etapa" no formulário
- **AND** o formulário pode ser submetido com sucesso sem informar `dataFim`

#### Scenario: Editar uma etapa existente sem data final
- **WHEN** o usuário abre o dialog para editar uma etapa já registrada
- **THEN** não existe campo "Data final etapa" no formulário
- **AND** o dado `dataFim` persistido anteriormente não é preenchido no formulário

### Requirement: API interna não envia data final ao salvar etapa de comunidade
O sistema SHALL enviar à API externa Ambrosio o payload de criação (`POST`) e atualização (`PATCH`) da etapa de uma comunidade sem incluir `dataFim`.

#### Scenario: Criar etapa sem data final
- **WHEN** o sistema envia `POST /api/ambrosio/comunidade/{comunidadeId}/etapa`
- **THEN** o corpo da requisição não contém a propriedade `dataFim`

#### Scenario: Atualizar etapa sem data final
- **WHEN** o sistema envia `PATCH /api/ambrosio/comunidade/{comunidadeId}/etapa/{etapaComunidadeId}`
- **THEN** o corpo da requisição não contém a propriedade `dataFim`

### Requirement: Sistema não lê nem exibe data final da etapa
O sistema SHALL NOT ler nem exibir `dataFim` ao carregar ou listar as etapas de uma comunidade, uma vez que a propriedade foi removida da lib, do backend e do banco de dados.

#### Scenario: Carregar comunidade sem data final
- **WHEN** o sistema carrega os dados de uma comunidade pelo hook `useComunidadeById`
- **THEN** nenhuma leitura ou normalização de `dataFim` é feita nas etapas da comunidade

#### Scenario: Listar etapas de uma comunidade
- **WHEN** a página de detalhes `/dashboard/comunidades/{id}` renderiza a listagem de etapas da comunidade
- **THEN** a linha de cada etapa exibe apenas a data de início da convivência, sem apresentar data final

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
O dialog SHALL permitir selecionar no máximo uma equipe da listagem e SHALL enviar o `equipeId` selecionado no salvamento da etapa; quando nenhuma equipe for selecionada, o campo `equipeId` SHALL NOT ser enviado. O campo SHALL ser apresentado como a equipe que conduziu a etapa (histórico) e a operação SHALL NOT alterar a equipe que leva a comunidade.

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

#### Scenario: Rótulo indica equipe histórica da etapa
- **WHEN** o dialog exibe o campo de equipe
- **THEN** o rótulo e o texto de ajuda informam que é a equipe que conduziu a etapa, mantida como histórico

#### Scenario: Etapa registrada não altera a equipe atual da comunidade
- **WHEN** o usuário cria, edita ou remove uma etapa com ou sem `equipeId`
- **THEN** a equipe que leva a comunidade permanece inalterada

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