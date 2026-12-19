# Tasks

## 1. Proxy de listagem de equipes

- [x] 1.1 Atualizar o `GET` de `src/app/api/ambrosio/equipe/route.ts` para ler `paroquiaId` e `tipoEquipeId` de `new URL(req.url).searchParams` e anexá-los à URL do Ambrosio apenas quando presentes; verificar no DevTools que `GET /api/ambrosio/equipe?paroquiaId=10&tipoEquipeId=1` chega ao Ambrosio com os dois filtros e que `GET /api/ambrosio/equipe` continua sem filtros.
- [x] 1.2 Adicionar cobertura Cypress em `cypress/e2e/comunidade-etapa-equipe.cy.ts` interceptando `GET /api/ambrosio/equipe` e verificando que o dialog dispara a requisição com `paroquiaId` da comunidade e `tipoEquipeId=1`; verificar que o spec passa com `npx cypress run --spec cypress/e2e/comunidade-etapa-equipe.cy.ts`.

## 2. Proxies de etapa

- [x] 2.1 Incluir `equipeId: payload.equipeId` no objeto `etapa` do `POST` em `src/app/api/ambrosio/comunidade/[comunidadeId]/etapa/route.ts`; verificar no DevTools que uma criação com equipe selecionada envia `equipeId` ao Ambrosio e que uma criação sem equipe omite o campo.
- [x] 2.2 Incluir `equipeId: payload.equipeId` no objeto `etapa` do `PATCH` em `src/app/api/ambrosio/comunidade/[comunidadeId]/etapa/[etapaComunidadeId]/route.ts`; verificar no DevTools que uma edição com equipe selecionada envia `equipeId` ao Ambrosio.
- [x] 2.3 Adicionar cobertura Cypress no spec `cypress/e2e/comunidade-etapa-equipe.cy.ts` para os payloads de criação e edição, verificando a presença de `equipeId` quando há seleção e a ausência quando não há; verificar que o spec passa com `npx cypress run --spec cypress/e2e/comunidade-etapa-equipe.cy.ts`.

## 3. Dialog de passagem de etapa

- [x] 3.1 Adicionar a prop `paroquiaId: number` ao `PassarComunidadeDeEtapa` e passá-la a partir de `src/app/dashboard/comunidades/[id]/page.tsx` usando `comunidade.paroquia.id`; verificar no navegador que o dialog recebe o id correto da paróquia.
- [x] 3.2 Implementar no dialog o carregamento das equipes com `GET /api/ambrosio/equipe?paroquiaId=<paroquiaId>&tipoEquipeId=1` ao abrir, com estados de loading, erro e lista vazia; verificar no navegador uma paróquia com equipes, uma sem equipes e uma falha simulada.
- [x] 3.3 Renderizar a listagem de equipes em uma `Table` com seleção única por radio, exibindo apenas a descrição da equipe; verificar no navegador que apenas uma equipe fica selecionada por vez e que a seleção pode ficar vazia.
- [x] 3.4 Adicionar `equipeId` opcional ao `formSchema`, inicializá-lo com `etapa?.equipe?.id` em `getDefaultValues` e reaplicá-lo no `handleOpenChange`; verificar no navegador que a edição de uma etapa com equipe abre com a equipe marcada e que uma etapa sem equipe abre sem seleção.
- [x] 3.5 Incluir `equipeId` no payload de `handleSubmit` apenas quando houver seleção; verificar no DevTools que criar/editar com equipe envia `equipeId` e que salvar sem equipe não envia o campo.
- [x] 3.6 Adicionar cobertura Cypress no spec `cypress/e2e/comunidade-etapa-equipe.cy.ts` para listagem, seleção única, estado vazio, pré-seleção na edição e payload com/sem `equipeId`; verificar que o spec passa com `npx cypress run --spec cypress/e2e/comunidade-etapa-equipe.cy.ts`.

## 4. Exibição na tabela de etapas

- [x] 4.1 Atualizar `src/app/dashboard/comunidades/[id]/page.tsx` para exibir, na coluna "Catequistas", a descrição da equipe e os nomes de `ce.equipe.pessoas`, mantendo "Não informado" quando não houver equipe; verificar no navegador uma comunidade com etapa vinculada e outra sem vínculo.
- [x] 4.2 Adicionar cobertura Cypress no spec `cypress/e2e/comunidade-etapa-equipe.cy.ts` para a coluna "Catequistas" com e sem equipe; verificar que o spec passa com `npx cypress run --spec cypress/e2e/comunidade-etapa-equipe.cy.ts`.
- [x] 4.3 Buscar `GET /api/ambrosio/equipe/:id` quando `ce.equipe.pessoas` vier vazio, exibindo os nomes e removendo o fallback "Sem catequistas"; verificar no navegador uma etapa cuja equipe não traz `pessoas` no payload da comunidade.

## 5. Integração e verificação final

- [x] 5.1 Rodar `npm run lint` e verificar que não há erros novos.
- [x] 5.2 Rodar `npm run build` e verificar que a aplicação compila sem erros de tipo.
- [x] 5.3 Executar o fluxo completo no navegador: criar uma etapa com equipe, conferir a exibição na tabela, editar a etapa e trocar a equipe, e salvar uma etapa sem equipe; confirmar que os payloads e a listagem de equipes existente (`/dashboard/equipes`) continuam funcionando.

## Workflow follow-up

- Arquivar a change após a revisão e sincronizar as specs de `comunidade/etapas` e `equipes`.
- Verificar o resultado arquivado com `openspec validate --specs`.
