# Spec Delta

## MODIFIED Requirements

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
