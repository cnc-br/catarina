# Proposal

## Why

O backend do Ambrosio passou a exigir o campo `paroquias` no payload de criação e edição de equipe (`POST /equipe` e `PATCH /equipe/:id`), como array não vazio de ids numéricos. O Catarina ainda não envia esse campo, então salvar uma equipe passa a falhar com `400`. Além disso, o formulário não mostra quais paróquias a equipe atende, o que impede o usuário de revisar e manter esse vínculo.

## What Changes

- **BREAKING**: incluir `paroquias: number[]` no payload de criação e edição de equipe, com pelo menos um id selecionado, conforme o contrato atual do backend.
- Listar todas as paróquias no formulário de equipe em uma tabela com seleção por linha, usando `GET /api/ambrosio/paroquia`, exibindo também a cidade e o estado (UF) de cada paróquia.
- Aplicar `text-sm` à tabela de paróquias e ampliar a largura do formulário para acomodar as novas colunas.
- Manter o conjunto de paróquias selecionadas no estado do formulário e enviá-lo no submit como `paroquias` (array de ids numéricos), tanto no `POST` quanto no `PATCH`.
- Pré-selecionar as paróquias já vinculadas quando o formulário é aberto em modo edição, lendo `equipe.paroquias` retornado por `GET /api/ambrosio/equipe/:id`.
- Bloquear o submit e exibir mensagem quando nenhuma paróquia estiver selecionada.
- Atualizar os proxies `POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/[id]` para repassar `paroquias` ao backend.
- Exibir, na página de detalhe da equipe, uma tabela somente leitura com as paróquias atendidas.
- Preservar o comportamento atual de busca, adição e remoção de catequistas, incluindo a tabela de catequistas selecionados abaixo do botão Salvar.
- Inicializar a seleção de catequistas na edição a partir de `equipe.pessoas`, para que salvar apenas a seleção de paróquias não remova os catequistas já vinculados.
- Usar o tipo `Equipe` da lib `neocatecumenal`, que já declara `paroquias: Paroquia[]`; não é necessário tipo local.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `equipes`: adiciona a listagem e seleção de paróquias no formulário, o envio de `paroquias` no payload, a pré-seleção na edição e a exibição das paróquias atendidas no detalhe da equipe.

## Impact

- **Formulário**: `src/components/custom/dashboard/equipe/form-equipe.tsx` — tabela de paróquias com cidade/UF, `text-sm`, container ampliado, estado de seleção, validação e merge no payload.
- **Carregamento**: `src/hooks/useEquipeConfigurations.ts` — passa a carregar `GET /api/ambrosio/paroquia` junto com tipos de equipe e carismas.
- **Páginas**: `src/app/dashboard/equipes/novo/page.tsx` e `src/app/dashboard/equipes/[id]/page.tsx` — repassam as paróquias ao formulário e usam o tipo `Equipe` da lib no detalhe/edição.
- **Proxies**: `src/app/api/ambrosio/equipe/route.ts` e `src/app/api/ambrosio/equipe/[id]/route.ts` — incluem `paroquias` no corpo enviado ao Ambrosio.
- **Dependência**: `neocatecumenal` já expõe `Equipe.paroquias` na versão `2.6.18`; manter a versão resolvida que inclui o campo.
- **API externa**: `GET /paroquia` (lista de paróquias), `GET /equipe/:id` (retorna `paroquias` como array de objetos) e `POST/PATCH /equipe` (recebem `paroquias` como array de ids).
- **Testes**: cobertura Cypress para seleção de paróquias, payload de criação/edição, pré-seleção na edição e bloqueio sem seleção.
- **Fora de escopo**: alterar o backend, paginar/ordenar a tabela de paróquias, exibir paróquias na listagem de equipes, alterar a seleção de catequistas e mudar o fluxo de permissões.
