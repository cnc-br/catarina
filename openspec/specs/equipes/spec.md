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
