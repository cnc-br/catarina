# Proposal

## Why

O dialog "Passar Comunidade de Etapa" registra etapa, local, data e observação, mas não permite informar quais catequistas evangelizaram aquela etapa. A coluna "Catequistas" da tabela de etapas em `/dashboard/comunidades/[id]` exibe sempre "Não informado", e o vínculo `ComunidadeEtapa.equipe` já existe no contrato do Ambrosio, porém nunca é preenchido pelo front.

## What Changes

- Incluir no dialog "Passar Comunidade de Etapa" uma listagem de equipes da paróquia da comunidade, carregada via `GET /api/ambrosio/equipe?paroquiaId=<id da paróquia>&tipoEquipeId=1`, com seleção única de uma equipe.
- Enviar o `equipeId` da equipe selecionada no payload de salvamento da etapa, tanto no `POST /api/ambrosio/comunidade/{comunidadeId}/etapa` (nova etapa) quanto no `PATCH /api/ambrosio/comunidade/{comunidadeId}/etapa/{etapaComunidadeId}` (edição), repassando-o ao Ambrosio.
- Pré-selecionar a equipe já vinculada (`etapa.equipe.id`) ao abrir a edição de uma etapa.
- Exibir a equipe selecionada e seus catequistas na coluna "Catequistas" da tabela de etapas, substituindo o texto fixo "Não informado".
- Estender o proxy `GET /api/ambrosio/equipe` para repassar os query params `paroquiaId` e `tipoEquipeId` ao Ambrosio, mantendo o comportamento atual quando nenhum filtro for enviado.
- Manter a seleção de equipe opcional: sem equipe selecionada, o campo `equipeId` não é enviado e o comportamento atual é preservado.

Sem **BREAKING** changes.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `comunidade/etapas`: o dialog passa a listar e selecionar uma equipe da paróquia, enviar `equipeId` no `POST`/`PATCH` da etapa, pré-selecionar a equipe na edição e exibir a equipe/catequistas na tabela de etapas.
- `equipes`: o proxy de listagem passa a aceitar e repassar os filtros `paroquiaId` e `tipoEquipeId`.

## Impact

- **Dialog**: `src/components/custom/dashboard/comunidade/dialog-passar-etapa.tsx` — nova listagem de equipes com seleção única, carregamento por `paroquiaId`, estado de loading/erro/vazio, pré-seleção na edição e envio de `equipeId`.
- **Página**: `src/app/dashboard/comunidades/[id]/page.tsx` — passa `paroquiaId` ao dialog e exibe a equipe/catequistas na coluna "Catequistas".
- **Proxies de etapa**: `src/app/api/ambrosio/comunidade/[comunidadeId]/etapa/route.ts` e `.../etapa/[etapaComunidadeId]/route.ts` — incluem `equipeId` no corpo enviado ao Ambrosio.
- **Proxy de equipe**: `src/app/api/ambrosio/equipe/route.ts` — `GET` repassa `paroquiaId` e `tipoEquipeId`.
- **Tipos**: `ComunidadeEtapa` da lib `neocatecumenal` já declara `equipe?: Equipe`; a listagem usa `EquipeComResponsavel` de `src/lib/equipe.ts` para os campos ainda ausentes na lib.
- **API externa**: `GET /equipe` passa a ser consumido com filtros; `POST`/`PATCH` de etapa passam a aceitar `equipeId`.
- **Testes**: nova cobertura Cypress para filtro da listagem, seleção, pré-seleção na edição e payload com `equipeId`.
- **Fora de escopo**: alterar o backend, permitir mais de uma equipe por etapa, filtrar por outros tipos de equipe além do `1` e remover o vínculo de equipe de uma etapa já salva.
