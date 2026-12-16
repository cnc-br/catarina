# configuracoes/etapas Specification

## Purpose

Permitir o cadastro e a edição das etapas do Catecumenato na página de configurações do dashboard, mantendo `descricao` e `parteEtapa` atualizadas e integradas à listagem existente.

## Requirements

### Requirement: Abrir formulário de cadastro de etapa
O sistema SHALL disponibilizar uma ação na página de configurações de etapas (`src/app/dashboard/(configuracoes)/etapas/page.tsx`) que abre um Dialog com o formulário de cadastro de uma nova etapa.

#### Scenario: Abrir cadastro a partir da página
- **WHEN** o usuário aciona a ação "Nova etapa"
- **THEN** o sistema exibe um Dialog com o formulário de cadastro vazio

#### Scenario: Fechar o cadastro sem salvar
- **WHEN** o usuário fecha o Dialog de cadastro sem submeter o formulário
- **THEN** o sistema descarta os dados informados e retorna à listagem inalterada

### Requirement: Abrir formulário de edição de etapa
O sistema SHALL disponibilizar uma ação de edição em cada etapa listada que abre o Dialog com o formulário preenchido com os valores atuais de `descricao` e `parteEtapa` da etapa selecionada.

#### Scenario: Abrir edição a partir da listagem
- **WHEN** o usuário aciona a ação de edição de uma etapa da listagem
- **THEN** o sistema exibe o Dialog com `descricao` e `parteEtapa` preenchidos com os dados da etapa selecionada

### Requirement: Selecionar parte da etapa
O sistema SHALL oferecer no formulário de etapa uma seleção de `parteEtapa` com os valores do enum `ParteEtapaEnum` da biblioteca `neocatecumenal`: `PRE_CATECUMENATO`, `CATECUMENATO` e `ELEICAO`.

#### Scenario: Listar as partes da etapa
- **WHEN** o usuário abre o formulário de etapa
- **THEN** o campo `parteEtapa` apresenta exatamente as opções Pré-catecumenato, Catecumenato e Eleição

#### Scenario: Submeter sem parte da etapa
- **WHEN** o usuário submete o formulário sem selecionar `parteEtapa`
- **THEN** o sistema impede o envio e exibe mensagem de validação no campo

### Requirement: Validar descrição da etapa
O sistema SHALL exigir que `descricao` seja informada, não vazia e com no máximo 50 caracteres, conforme o contrato do backend Ambrosio.

#### Scenario: Descrição vazia
- **WHEN** o usuário submete o formulário com `descricao` vazia
- **THEN** o sistema impede o envio e exibe mensagem de validação no campo

#### Scenario: Descrição acima do limite
- **WHEN** o usuário informa uma `descricao` com mais de 50 caracteres e submete o formulário
- **THEN** o sistema impede o envio e exibe mensagem de validação no campo

### Requirement: Cadastrar etapa via API
O sistema SHALL expor `POST /api/ambrosio/configuracoes/etapas` para criar uma etapa, repassando `descricao` e `parteEtapa` ao backend Ambrosio com a credencial do usuário autenticado.

#### Scenario: Cadastro bem-sucedido
- **WHEN** o formulário de cadastro é submetido com dados válidos
- **THEN** o sistema cria a etapa no backend
- **AND** fecha o Dialog
- **AND** atualiza a listagem incluindo a nova etapa

#### Scenario: Erro de cadastro
- **WHEN** a requisição de cadastro falha no backend
- **THEN** o sistema exibe a mensagem de erro retornada
- **AND** mantém o Dialog aberto com os dados informados para nova tentativa

### Requirement: Atualizar etapa via API
O sistema SHALL expor `PATCH /api/ambrosio/configuracoes/etapas/{id}` para atualizar uma etapa existente, recebendo o identificador ao final da rota e repassando `descricao` e `parteEtapa` ao backend com a credencial do usuário autenticado.

#### Scenario: Atualização bem-sucedida
- **WHEN** o formulário de edição é submetido com dados válidos
- **THEN** o sistema persiste as alterações no backend
- **AND** fecha o Dialog
- **AND** atualiza a listagem com os novos valores

#### Scenario: Etapa inexistente
- **WHEN** a requisição de atualização recebe `404` do backend
- **THEN** o sistema exibe a mensagem de erro retornada
- **AND** mantém o Dialog aberto com os dados informados

#### Scenario: Usuário sem permissão
- **WHEN** o backend responde `403` para o cadastro ou a atualização
- **THEN** o sistema exibe a mensagem de erro retornada sem alterar a listagem

### Requirement: Exibir parte da etapa na listagem
O sistema SHALL exibir a `parteEtapa` de cada etapa na listagem, permitindo identificar a qual parte do Catecumenato a etapa pertence.

#### Scenario: Etapa com parte identificada
- **WHEN** a listagem de etapas é carregada
- **THEN** cada etapa exibe sua `descricao` acompanhada da indicação da `parteEtapa` correspondente
