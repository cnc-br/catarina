# Spec Delta

## ADDED Requirements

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
