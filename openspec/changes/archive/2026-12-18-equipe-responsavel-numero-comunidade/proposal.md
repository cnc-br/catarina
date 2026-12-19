# Proposal

## Why

O backend do Ambrosio mudou o contrato de criação e edição de equipe: `POST /equipe` e `PATCH /equipe/:id` não recebem mais `descricao` (passa a ser gerada pelo sistema) e passaram a exigir `responsavelId`, além do novo campo opcional `numeroEquipeNaComunidade`. O Catarina continua enviando `descricao` e não envia `responsavelId`, então salvar uma equipe passa a falhar com `400`. O formulário também não permite escolher o responsável nem informar o número da equipe na comunidade.

## What Changes

- **BREAKING**: remover o campo `descricao` do payload de criação e edição de equipe; o front deixa de montar e enviar a descrição, que passa a ser gerada pelo backend no formato `Paróquia - Com. 1 - Equipe 1 - (Nome do Responsável)`.
- **BREAKING**: incluir `responsavelId` (obrigatório) no payload de `POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/:id`, selecionado entre as pessoas da equipe (`pessoas`).
- Incluir `numeroEquipeNaComunidade` (opcional) no payload, com valor padrão `1` no `POST` e validação de inteiro positivo.
- Remover o input "Descrição" do formulário de equipe e exibir a descrição gerada (somente leitura) na listagem e no detalhe, a partir da resposta da API.
- Adicionar ao formulário um seletor de responsável restrito às pessoas selecionadas como catequistas, exigindo a escolha de um responsável para salvar.
- Adicionar ao formulário um campo numérico para o número da equipe na comunidade, iniciando em `1`.
- Pré-selecionar `responsavelId` e `numeroEquipeNaComunidade` na edição, lendo `GET /api/ambrosio/equipe/:id`.
- Atualizar os proxies `POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/[id]` para repassar `responsavelId` e `numeroEquipeNaComunidade` e parar de repassar `descricao`.
- Exibir `responsavelId` e `numeroEquipeNaComunidade` na listagem e no detalhe da equipe.
- Preservar o comportamento atual de seleção de catequistas e de paróquias.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `equipes`: o formulário passa a exigir `responsavelId` (entre as pessoas da equipe) e a informar `numeroEquipeNaComunidade`, deixa de enviar `descricao` e passa a exibir a descrição gerada pelo sistema, além do responsável e do número da equipe na listagem e no detalhe.

## Impact

- **Formulário**: `src/components/custom/dashboard/equipe/form-equipe.tsx` — remoção do campo `descricao`, seletor de responsável restrito às pessoas selecionadas, campo numérico `numeroEquipeNaComunidade`, validação e merge no payload.
- **Listagem**: `src/components/custom/dashboard/equipe/list-equipe.tsx` — exibe descrição gerada, responsável e número da equipe.
- **Páginas**: `src/app/dashboard/equipes/[id]/page.tsx` — exibe responsável e número da equipe no detalhe e inicializa a edição com os novos campos.
- **Proxies**: `src/app/api/ambrosio/equipe/route.ts` e `src/app/api/ambrosio/equipe/[id]/route.ts` — incluem `responsavelId` e `numeroEquipeNaComunidade` e removem `descricao` do corpo enviado ao Ambrosio.
- **Tipos**: `neocatecumenal` (versão publicada `2.6.23`) ainda não declara `responsavelId` nem `numeroEquipeNaComunidade` em `Equipe`; o front precisa de um tipo estendido local até a lib ser atualizada.
- **API externa**: `GET /equipe`, `GET /equipe/:id`, `POST /equipe` e `PATCH /equipe/:id` passam a trafegar `responsavelId` e `numeroEquipeNaComunidade`; `POST`/`PATCH` rejeitam `descricao` enviada (ignorada) e validam o responsável (400/403/404).
- **Testes**: cobertura Cypress para seleção de responsável, número da equipe, payload sem `descricao` e exibição da descrição gerada.
- **Fora de escopo**: alterar o backend, gerar a descrição no front, alterar a seleção de catequistas/paróquias e mudar o fluxo de permissões.
