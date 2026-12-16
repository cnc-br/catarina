# Proposal

## Why

A página de configurações de etapas (`src/app/dashboard/(configuracoes)/etapas/page.tsx`) hoje apenas lista as etapas do Catecumenato; não há como cadastrar uma nova etapa nem corrigir `descricao`/`parteEtapa` de uma existente. O backend Ambrosio já expõe `POST /etapas` e `PATCH /etapas/:id` (restritos a `ADMIN`) e a lib `neocatecumenal` instalada (2.6.23) já exporta `Etapa` e `ParteEtapaEnum`, então falta apenas o frontend consumir esse contrato.

## What Changes

- Adicionar `POST` ao route handler `src/app/api/ambrosio/configuracoes/etapas/route.ts`, repassando `{ descricao, parteEtapa }` para `AmbrosioBaseUrl/etapas` com o token do cookie `token`.
- Criar o route handler `src/app/api/ambrosio/configuracoes/etapas/[id]/route.ts` com `PATCH`, repassando `{ descricao, parteEtapa }` para `AmbrosioBaseUrl/etapas/{id}` com o token do cookie.
- Criar um Dialog único de etapa (`EtapaDialog`) usado tanto para cadastro quanto para edição, com formulário `react-hook-form` + `zod`: `descricao` (Input, obrigatória, até 50 caracteres) e `parteEtapa` (Select com os valores de `ParteEtapaEnum`).
- Integrar o Dialog à página de etapas: botão "Nova etapa" no cabeçalho do card e ação de edição (ícone `Pencil`) por linha, com refetch da lista após sucesso.
- Tipar a página com a interface `Etapa` da lib `neocatecumenal`, substituindo o tipo local que hoje só conhece `id` e `descricao`.

## Capabilities

### New Capabilities

- `configuracoes/etapas`: gestão das etapas do Catecumenato na página de configurações, incluindo cadastro e edição de `descricao` e `parteEtapa` via Dialog e os endpoints de API correspondentes.

### Modified Capabilities

<!-- Nenhuma capability existente tem requisitos alterados; a listagem de etapas passa a ser coberta pela nova capability. -->

## Impact

- **UI**: `src/app/dashboard/(configuracoes)/etapas/page.tsx`; novos componentes em `src/components/custom/dashboard/etapas/` (Dialog e schema do formulário).
- **API**: `src/app/api/ambrosio/configuracoes/etapas/route.ts` (ganha `POST`, mantém `GET`) e novo `src/app/api/ambrosio/configuracoes/etapas/[id]/route.ts` (`PATCH`).
- **Data Model**: interface `Etapa` (`id`, `descricao`, `parteEtapa`) e enum `ParteEtapaEnum` (`PRE_CATECUMENATO`, `CATECUMENATO`, `ELEICAO`) da lib `neocatecumenal`.
- **Dependências**: nenhuma nova; `neocatecumenal` já está instalada em 2.6.23 (o `package.json` declara `^2.6.17`, faixa que já resolve para essa versão).
- **Permissões**: `POST`/`PATCH` no backend exigem papel `ADMIN`; usuários sem permissão recebem erro do backend, que deve ser exibido no Dialog.
- **Fora de escopo**: exclusão de etapa (não existe rota no backend) e alteração do contrato do `GET /etapas`.
