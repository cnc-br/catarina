# Tasks

## 1. Tipos e contrato local

- [x] 1.1 Criar `src/lib/comunidade.ts` com `ComunidadeComEquipe` (`Omit<Comunidade, "equipeQueLevaComunidade"> & { equipeQueLevaComunidade?: Equipe | null }`) e `ComunidadePayload` (`equipeId?: number | null`); verificar com `npx tsc --noEmit` que os tipos compilam e que `equipeQueLevaComunidade` aceita `null`.
- [x] 1.2 Aplicar `ComunidadeComEquipe` em `src/hooks/useComunidadeById.ts`, em `src/app/dashboard/comunidades/page.tsx`, em `src/components/custom/dashboard/comunidade/list-comunidade.tsx` e na prop `comunidade` de `src/components/custom/dashboard/comunidade/form-comunidade.tsx`; verificar com `npx tsc --noEmit` que nenhum ponto do código assume o campo como não nulo.

## 2. Proxy de comunidade

- [x] 2.1 Adicionar cobertura Cypress em `cypress/e2e/comunidade-equipe-que-leva.cy.ts` para o proxy de criação: interceptar `POST /api/ambrosio/comunidade` e verificar que `equipeId` é enviado quando presente e omitido quando ausente; verificar que o spec falha antes da implementação (red).
- [x] 2.2 Atualizar `src/app/api/ambrosio/comunidade/route.ts` para copiar `equipeId` ao corpo enviado ao Ambrosio somente quando a chave existir no payload recebido (`Object.prototype.hasOwnProperty.call`); verificar que o cenário de criação do spec 2.1 passa (green).
- [x] 2.3 Adicionar ao mesmo spec os cenários de edição (`PATCH /api/ambrosio/comunidade/:id`) para `equipeId` inteiro, `equipeId: null` e campo omitido; atualizar `src/app/api/ambrosio/comunidade/[comunidadeId]/route.ts` com o mesmo repasse condicional e verificar que os cenários passam.
- [x] 2.4 Rodar `npx cypress run --spec cypress/e2e/comunidade-equipe-que-leva.cy.ts` e verificar que os cenários de proxy passam sem erros de lint em `npm run lint`.

## 3. Formulário de comunidade

- [x] 3.1 Adicionar ao spec `cypress/e2e/comunidade-equipe-que-leva.cy.ts` o cenário de carregamento do campo: ao abrir `/dashboard/comunidades/9` em modo edição, interceptar `GET /api/ambrosio/equipe?*` e verificar os filtros `paroquiaId` da comunidade e `tipoEquipeId=1`, além das opções listadas e de "Sem equipe"; verificar que o cenário falha antes da implementação.
- [x] 3.2 Implementar em `src/components/custom/dashboard/comunidade/form-comunidade.tsx` o campo "Equipe que leva a comunidade" com `Select` (sentinela `"none"` para "Sem equipe"), carregamento das equipes com `paroquiaIdEfetivo = paroquiaId ?? comunidade?.paroquia?.id`, estados de loading/erro/vazio e aviso de falha sem bloquear o salvamento; verificar que o cenário 3.1 passa.
- [x] 3.3 Anexar `comunidade.equipeQueLevaComunidade` à lista de opções quando o id atual não vier no filtro da paróquia, deduplicando por id, e inicializar o campo com `String(comunidade?.equipeQueLevaComunidade?.id ?? "none")`; adicionar cenário Cypress de pré-seleção e verificar que a equipe atual aparece marcada mesmo fora da lista filtrada.
- [x] 3.4 Montar o payload com `equipeId` apenas quando a seleção mudar: omitir na criação com "Sem equipe", omitir na edição sem alteração, enviar `null` ao selecionar "Sem equipe" e enviar o inteiro ao escolher outra equipe; adicionar cenários Cypress para os quatro casos e verificar que passam.
- [x] 3.5 Tratar no `handleSubmit` as respostas `400` (validação do campo), `403`/`401` (permissão/escopo) e `404` (equipe inexistente), normalizando `message` em array e substituindo o `res.text` atual; adicionar cenários Cypress para `400`, `403` e `404` verificando o toast e que o formulário permanece aberto com a seleção; verificar que passam.
- [x] 3.6 Verificar no navegador (`npm run dev`) a criação com e sem equipe e a edição definindo, trocando, preservando e limpando a equipe, conferindo os corpos das requisições no DevTools.

## 4. Exibição da comunidade

- [x] 4.1 Adicionar cenários Cypress em `cypress/e2e/comunidade-equipe-que-leva.cy.ts` para o detalhe: comunidade com `equipeQueLevaComunidade` preenchido exibe a `descricao` em "Equipe que leva a comunidade", comunidade com `null` exibe "Sem equipe definida" sem erro, e os carismas continuam em seção separada; verificar que falham antes da implementação.
- [x] 4.2 Implementar o bloco "Equipe que leva a comunidade" em `src/app/dashboard/comunidades/[id]/page.tsx` usando `equipeQueLevaComunidade?.descricao`, mantendo o card de carismas e o rótulo histórico da tabela de etapas; verificar que os cenários 4.1 passam.
- [x] 4.3 Adicionar cenários Cypress para a listagem (`/dashboard/comunidades`) com equipe preenchida e com `null`; adicionar a coluna "Equipe que leva a comunidade" em `src/components/custom/dashboard/comunidade/list-comunidade.tsx` e verificar que os cenários passam.

## 5. Etapas da comunidade

- [x] 5.1 Atualizar `cypress/e2e/comunidade-etapa-equipe.cy.ts` para esperar o rótulo "Equipe que conduziu a etapa" e o texto de ajuda de histórico no dialog; verificar que o spec falha antes da mudança.
- [x] 5.2 Alterar em `src/components/custom/dashboard/comunidade/dialog-passar-etapa.tsx` o rótulo do campo de equipe e adicionar texto de ajuda explicitando que é histórico e não altera a equipe que leva a comunidade, sem tocar no payload; verificar que o spec 5.1 passa.

## 6. Integração e verificação final

- [x] 6.1 Rodar `npx cypress run --spec cypress/e2e/comunidade-equipe-que-leva.cy.ts` e `npx cypress run --spec cypress/e2e/comunidade-etapa-equipe.cy.ts` e verificar que ambos passam.
- [x] 6.2 Rodar `npm run lint` e `npx tsc --noEmit` e verificar que não há erros novos.
- [x] 6.3 Rodar `npm run build` e verificar que a aplicação compila.
- [x] 6.4 Rodar `openspec validate equipe-que-leva-comunidade-frontend --strict` e verificar que a change continua válida após a implementação.

## Workflow follow-up

- Revisão humana da change antes de arquivar; não arquivar automaticamente.
- Pendência registrada (fora do escopo desta change): fluxo de exclusão de equipe no front com `DELETE /api/ambrosio/equipe/:id` e tratamento de `409 Conflict` ("Não é possível excluir a equipe: existem comunidades vinculadas."), mantendo a equipe e seus vínculos na interface.
- Após aprovação, arquivar a change e sincronizar as specs `comunidade/equipe-que-leva` (nova) e `comunidade/etapas` (modificada).
