# Spec Delta

## ADDED Requirements

### Requirement: Exibir distribuição de etapas de formação por parte
A seção "Dados do sistema" SHALL exibir, abaixo dos cards de indicadores, o card "Etapas por parte" com a quantidade de etapas de formação cadastradas em cada parte do Catecumenato informada em `parteEtapa` do payload de `GET {ambrosio}/dashboard`, sempre listando as três partes conhecidas — `PRE_CATECUMENATO`, `CATECUMENATO` e `ELEICAO` — com seus rótulos em português "Pré-catecumenato", "Catecumenato" e "Eleição", cada linha com quantidade e barra proporcional ao total.

#### Scenario: Distribuição completa das partes
- **WHEN** o payload contém `parteEtapa = { PRE_CATECUMENATO: 2, CATECUMENATO: 3, ELEICAO: 1 }`
- **THEN** o card "Etapas por parte" exibe três linhas — "2 Pré-catecumenato", "3 Catecumenato" e "1 Eleição" — com barras proporcionais a 33%, 50% e 17% do total de 6

#### Scenario: Parte sem etapas cadastradas
- **WHEN** uma das partes do payload é `0` ou está ausente (ex.: `parteEtapa = { PRE_CATECUMENATO: 2, CATECUMENATO: 0 }`)
- **THEN** a parte é exibida com valor `0` e barra vazia, sem ocultar a linha

#### Scenario: Nenhuma etapa cadastrada
- **WHEN** o payload contém `parteEtapa = { PRE_CATECUMENATO: 0, CATECUMENATO: 0, ELEICAO: 0 }`
- **THEN** o card "Etapas por parte" exibe as três partes com valor `0` e percentual `0`, sem erro de divisão por zero

#### Scenario: Payload sem o atributo parteEtapa
- **WHEN** o payload do resumo não contém `parteEtapa`
- **THEN** o card "Etapas por parte" ainda é exibido, com as três partes em `0`, mantendo o restante da seção "Dados do sistema" inalterado
