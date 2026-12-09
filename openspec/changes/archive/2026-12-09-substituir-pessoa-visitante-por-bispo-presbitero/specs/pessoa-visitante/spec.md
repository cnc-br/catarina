# Spec Delta

## REMOVED Requirements

### Requirement: Aviso de uso do cadastro sem CPF
**Reason**: O fluxo de pessoa visitante foi removido do backend; o cadastro sem CPF agora é feito diretamente nas rotas de bispo e presbítero.
**Migration**: Use o dialog "Cadastrar sem CPF" para escolher entre bispo (`/dashboard/bispos/novo`) e padre/presbítero (`/dashboard/presbiteros/novo`).

### Requirement: Ponto de entrada a partir do cadastro de pessoa com CPF
**Reason**: O link para `/dashboard/pessoas/visitante/novo` não existe mais; o ponto de entrada passou a ser um dialog de escolha.
**Migration**: Use o acionador "Cadastrar sem CPF" abaixo do campo CPF, que abre o dialog de escolha.

### Requirement: Campos do cadastro de pessoa sem CPF
**Reason**: Os campos `descricao`, `tipo` e o vínculo condicional foram substituídos pelos contratos de `Bispo` e `Presbitero`.
**Migration**: Use os formulários de bispo e presbítero, com os campos e enums definidos em `neocatecumenal`.

### Requirement: Vínculo condicional ao tipo de pessoa visitante
**Reason**: O enum `tipoPessoaVisitante` não existe mais; bispo tem vínculo opcional com diocese e presbítero com paróquia.
**Migration**: Cadastre bispo com `dioceseId` opcional e presbítero com `paroquiaId` opcional.

### Requirement: Rota de proxy para criação de pessoa visitante
**Reason**: `POST /pessoa-visitante` retorna `404` no backend.
**Migration**: Use `POST /api/ambrosio/bispo` ou `POST /api/ambrosio/presbitero`.

### Requirement: Feedback após o cadastro sem CPF
**Reason**: O fluxo de cadastro sem CPF foi substituído pelos formulários de bispo e presbítero.
**Migration**: Os novos formulários exibem toast de sucesso e redirecionam para `/dashboard/pessoas`.

### Requirement: Listagem de pessoas com payload unificado
**Reason**: A origem `PESSOA_VISITANTE` não existe mais; a listagem passou a tratar `PESSOA`, `BISPO` e `PRESBITERO`.
**Migration**: Use a capability `pessoa-listagem` e navegue para o detalhe conforme a origem do registro.
