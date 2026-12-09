# cadastro-sem-cpf Specification

## Purpose

Oferece o ponto de entrada "Cadastrar sem CPF" no formulário de pessoa, permitindo escolher entre bispo e padre (presbítero) sem uma tela intermediária.

## Requirements

### Requirement: Dialog de escolha do cadastro sem CPF
O formulário `/dashboard/pessoas/novo` SHALL exibir, abaixo do campo "CPF", o acionador "Cadastrar sem CPF" que abre um dialog com o título "Cadastrar pessoa sem CPF" e as opções "Bispo" e "Padre (Presbítero)".

#### Scenario: Dialog aberto
- **WHEN** um usuário autenticado aciona "Cadastrar sem CPF"
- **THEN** o dialog exibe o título "Cadastrar pessoa sem CPF" e as opções "Bispo" e "Padre (Presbítero)"

#### Scenario: Dialog fechado sem navegar
- **WHEN** o usuário fecha o dialog por cancelar, tecla Escape ou clique fora
- **THEN** o dialog fecha e o usuário permanece no formulário de pessoa, sem navegação

### Requirement: Opções do dialog
A opção "Bispo" SHALL navegar para `/dashboard/bispos/novo` e a opção "Padre (Presbítero)" SHALL navegar para `/dashboard/presbiteros/novo`.

#### Scenario: Opção Bispo
- **WHEN** o usuário seleciona "Bispo"
- **THEN** o sistema navega para `/dashboard/bispos/novo`

#### Scenario: Opção Padre
- **WHEN** o usuário seleciona "Padre (Presbítero)"
- **THEN** o sistema navega para `/dashboard/presbiteros/novo`

### Requirement: Disponibilidade do cadastro sem CPF sem checagem local de perfil
O acionador "Cadastrar sem CPF" e as opções do dialog SHALL ser exibidos para qualquer usuário autenticado, sem consultar o papel no frontend; a autorização da criação SHALL ser decidida pelo backend.

#### Scenario: Acionador visível
- **WHEN** qualquer usuário autenticado acessa o formulário de pessoa
- **THEN** o acionador "Cadastrar sem CPF" é exibido

#### Scenario: Criação bloqueada pelo backend
- **WHEN** o usuário escolhe uma opção, preenche o formulário e o backend responde `403`
- **THEN** o formulário exibe a mensagem de falta de permissão e mantém os dados preenchidos
