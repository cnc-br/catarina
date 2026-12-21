# Proposal

## Why

No Caminho Neocatecumenal, "catequistas" tem dois significados distintos: os catequistas eleitos pela própria comunidade (carismas vinculados, a partir do 2º Escrutínio) e a **equipe que evangeliza e leva a comunidade**, em regra formada por pessoas de fora dela. O backend (`ambrosio`, change `equipe-que-leva-comunidade`) passou a registrar a equipe atual em `comunidade.equipeId` e a expô-la como `equipeQueLevaComunidade`, mas o Catarina ainda não lê nem grava esse campo: o formulário de comunidade não permite definir a equipe, a listagem/detalhe não a exibem e o proxy descarta `equipeId`. Sem isso, a equipe atual da comunidade não pode ser cadastrada nem consultada pela interface, e os dois conceitos de catequista continuam indistinguíveis na tela.

## What Changes

- **Proxy de comunidade passa a repassar `equipeId`** em `POST /api/ambrosio/comunidade` e `PATCH /api/ambrosio/comunidade/:comunidadeId`, preservando a distinção entre campo omitido (preserva) e `null` (limpa).
- **Formulário de comunidade (criação e edição)** ganha o campo "Equipe que leva a comunidade": um select com "Sem equipe" e as equipes da paróquia, carregadas com `GET /api/ambrosio/equipe?paroquiaId=<paróquia>&tipoEquipeId=1` (mesma listagem/filtro do dialog de etapa). Na edição, pré-preenche com `comunidade.equipeQueLevaComunidade?.id`; limpar a seleção envia `equipeId: null`; sem alteração, o campo não é enviado.
- **Tratamento de erros de `equipeId`**: `400` vira mensagem de validação do campo, `403` vira mensagem de permissão/escopo e `404` de equipe inexistente vira feedback claro, sempre sem salvar estado incorreto na tela.
- **Listagem e detalhe da comunidade** exibem a equipe que leva a comunidade a partir de `equipeQueLevaComunidade`, com estado vazio "Sem equipe definida", tolerando `null` sem erro de renderização e mantendo os carismas/catequistas eleitos visualmente separados.
- **Etapas da comunidade** têm rótulos e textos de ajuda revisados para explicitar que `equipeId` da etapa é a **equipe que conduziu a etapa (histórico)**, sem sincronização com `comunidade.equipeId`.
- **Tipo local anulável** para `equipeQueLevaComunidade`: a lib `neocatecumenal` (2.6.24, já instalada) declara o campo como `Equipe` não nulo, mas a API responde `null`; o front trata explicitamente como `Equipe | null` sem depender de nova publicação da lib.
- **Textos e UX** padronizados em "Equipe que leva a comunidade", sem chamá-la de "catequistas da comunidade" ou "responsáveis da comunidade".

Fora de escopo: alterar o backend, criar endpoints, validar automaticamente que membros da equipe não pertencem à comunidade, fazer backfill de comunidades existentes e implementar o fluxo de exclusão de equipe com `409 Conflict` (não existe hoje no front; registrado como pendência).

## Capabilities

### New Capabilities

- `comunidade/equipe-que-leva`: definição, edição, exibição e tratamento de erros da equipe que leva a comunidade no Catarina, incluindo o repasse de `equipeId` pelo proxy e a distinção visual/terminológica em relação aos catequistas eleitos pela comunidade e ao histórico de equipe por etapa.

### Modified Capabilities

- `comunidade/etapas`: os rótulos e textos de ajuda do campo de equipe da etapa passam a explicitar que se trata da equipe que conduziu a etapa (histórico), sem alterar a equipe atual da comunidade.

## Impact

- **Proxies**: `src/app/api/ambrosio/comunidade/route.ts` e `src/app/api/ambrosio/comunidade/[comunidadeId]/route.ts` — incluir `equipeId` no corpo enviado ao Ambrosio quando presente (inclusive `null`).
- **Tipos**: `src/lib/comunidade.ts` (novo) com `ComunidadeComEquipe`/payload de comunidade anulando `equipeQueLevaComunidade` e aceitando `equipeId?: number | null`.
- **Formulário**: `src/components/custom/dashboard/comunidade/form-comunidade.tsx` — novo campo de equipe com carregamento, estados de loading/erro/vazio, pré-preenchimento e tratamento de `400`/`403`/`404`.
- **Detalhe**: `src/app/dashboard/comunidades/[id]/page.tsx` — card/dado da equipe que leva a comunidade, com estado vazio e separação dos carismas.
- **Listagem**: `src/components/custom/dashboard/comunidade/list-comunidade.tsx` — coluna/indicação da equipe que leva a comunidade.
- **Hook**: `src/hooks/useComunidadeById.ts` — normalização do tipo anulável de `equipeQueLevaComunidade`.
- **Etapas**: `src/components/custom/dashboard/comunidade/dialog-passar-etapa.tsx` — rótulos/ajuda de histórico.
- **Testes**: novo spec Cypress `cypress/e2e/comunidade-equipe-que-leva.cy.ts` cobrindo criação com/sem equipe, edição (definir, trocar, preservar, limpar), exibição com objeto e `null`, e erros `400`/`403`/`404`; ajuste do spec `cypress/e2e/comunidade-etapa-equipe.cy.ts` para os textos de histórico.
- **Dependência**: `neocatecumenal` já está em `2.6.24` (declara `Comunidade.equipeQueLevaComunidade`); nenhuma atualização é necessária.
- **API externa**: `POST`/`PATCH /comunidade` passam a ser consumidos com `equipeId`; `GET /comunidade` e `GET /comunidade/:id` passam a ser lidos com `equipeQueLevaComunidade`.
