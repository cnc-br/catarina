# comunidade/transferencia-pessoa Specification

## Purpose

Permite mover uma pessoa de sua comunidade atual para outra a partir da página de detalhe da pessoa, escolhendo o motivo da movimentação (transferência real ou correção de cadastro feito na comunidade errada), deixando o backend mover o cônjuge vinculado junto automaticamente.

## Requirements

### Requirement: Exibir a ação de mover comunidade no card "Comunidade"

O sistema SHALL exibir a ação "Mover para outra comunidade" no card "Comunidade" da página `/dashboard/pessoas/[id]` quando a pessoa possui comunidade vinculada, e SHALL NOT exibir essa ação quando a pessoa não possui comunidade.

#### Scenario: Pessoa com comunidade vinculada
- **WHEN** a página `/dashboard/pessoas/[id]` é exibida e `pessoa.comunidade` está preenchida
- **THEN** o card "Comunidade" exibe a ação "Mover para outra comunidade"

#### Scenario: Pessoa sem comunidade
- **WHEN** a página `/dashboard/pessoas/[id]` é exibida e a pessoa não possui comunidade
- **THEN** o card "Comunidade" exibe o fluxo de informar comunidade e não exibe a ação "Mover para outra comunidade"

### Requirement: Selecionar a comunidade de destino

O sistema SHALL permitir selecionar a comunidade de destino pesquisando por paróquia e número da comunidade, considerando apenas comunidades dentro do escopo do usuário, e SHALL manter a confirmação desabilitada até que uma comunidade de destino válida esteja selecionada.

#### Scenario: Comunidade de destino encontrada
- **WHEN** o usuário informa paróquia e número de uma comunidade existente e clica em pesquisar
- **THEN** o sistema exibe os dados da comunidade encontrada (número, paróquia, cidade, etapa)
- **AND** habilita a confirmação da movimentação

#### Scenario: Comunidade de destino não encontrada
- **WHEN** o usuário informa paróquia e número sem comunidade correspondente
- **THEN** o sistema informa que nenhuma comunidade foi encontrada
- **AND** mantém a confirmação da movimentação desabilitada

### Requirement: Selecionar o motivo da movimentação

O sistema SHALL oferecer a escolha do motivo da movimentação entre "Transferência" (`TRANSFERENCIA`) e "Cadastro feito na comunidade errada" (`CORRECAO_CADASTRO`), assumindo `TRANSFERENCIA` como valor padrão.

#### Scenario: Motivo padrão
- **WHEN** o dialog de movimentação é aberto
- **THEN** o motivo selecionado é "Transferência" (`TRANSFERENCIA`)

#### Scenario: Motivo de correção de cadastro
- **WHEN** o usuário seleciona "Cadastro feito na comunidade errada" e confirma a movimentação
- **THEN** o sistema envia o motivo `CORRECAO_CADASTRO` na requisição de movimentação

### Requirement: Avisar sobre a movimentação do cônjuge

O sistema SHALL informar no dialog de movimentação que o cônjuge vinculado será movido junto automaticamente quando a pessoa tiver cônjuge, e SHALL NOT executar nenhuma chamada referente ao cônjuge.

#### Scenario: Pessoa com cônjuge
- **WHEN** o dialog de movimentação é exibido para uma pessoa com cônjuge vinculado
- **THEN** o sistema exibe o aviso de que o cônjuge será movido junto

#### Scenario: Pessoa sem cônjuge
- **WHEN** o dialog de movimentação é exibido para uma pessoa sem cônjuge vinculado
- **THEN** o sistema não exibe o aviso de movimentação do cônjuge

### Requirement: Executar a movimentação e atualizar a tela

O sistema SHALL enviar a movimentação à rota proxy (`PATCH`) com o motivo escolhido e, ao receber resposta 200, SHALL passar a exibir no card "Comunidade" os dados atualizados da pessoa já com a comunidade de destino, exibir confirmação de sucesso e fechar o dialog, sem exigir recarregamento manual da página.

#### Scenario: Movimentação concluída com sucesso
- **WHEN** o usuário confirma a movimentação e a requisição responde com 200
- **THEN** o card "Comunidade" passa a exibir a comunidade de destino
- **AND** o sistema exibe uma mensagem de sucesso
- **AND** o dialog de movimentação é fechado

### Requirement: Tratar erros da movimentação

O sistema SHALL exibir mensagem amigável correspondente quando a movimentação falhar com 400, 401, 403, 404 ou 406, e SHALL manter a comunidade exibida e o dialog inalterados.

#### Scenario: Erro de validação do motivo
- **WHEN** a movimentação responde com 400
- **THEN** o sistema exibe mensagem informando que o motivo informado é inválido

#### Scenario: Sem permissão ou fora do escopo
- **WHEN** a movimentação responde com 401 ou 403
- **THEN** o sistema exibe mensagem informando que o usuário não tem permissão para mover a pessoa
- **AND** nenhuma alteração é aplicada ao card "Comunidade"

#### Scenario: Registro não encontrado
- **WHEN** a movimentação responde com 404
- **THEN** o sistema exibe mensagem informando que a comunidade de destino ou a pessoa não foi encontrada
- **AND** nenhuma alteração é aplicada ao card "Comunidade"

#### Scenario: Identificador inválido
- **WHEN** a movimentação responde com 406
- **THEN** o sistema exibe mensagem informando que os dados informados são inválidos

### Requirement: Rota proxy de movimentação de pessoa

O sistema SHALL expor `PATCH /api/ambrosio/comunidade/[comunidadeId]/pessoa/[pessoaId]` que, com sessão autenticada, encaminha o `motivo` (assumindo `TRANSFERENCIA` quando ausente) à API ambrosio e repassa o status e a resposta da API.

#### Scenario: Requisição sem sessão autenticada
- **WHEN** a rota proxy de movimentação é chamada sem token de sessão
- **THEN** o sistema responde com 401 e nenhuma chamada é feita à API ambrosio

#### Scenario: Requisição autenticada sem motivo
- **WHEN** a rota proxy de movimentação é chamada com sessão válida e sem corpo
- **THEN** o sistema encaminha a movimentação à API ambrosio com o motivo `TRANSFERENCIA`
- **AND** devolve o status e o corpo retornados pela API ambrosio
