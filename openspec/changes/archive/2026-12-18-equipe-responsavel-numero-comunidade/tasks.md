# Tasks

## 1. Tipo estendido de Equipe

- [x] 1.1 Definir um tipo local que estenda `Equipe` da lib `neocatecumenal` com `responsavelId?: number` e `numeroEquipeNaComunidade?: number` (por exemplo em `src/lib` ou junto ao formulário) e usá-lo no estado da página de edição, no prop `equipe` do formulário e na listagem/detalhe; verificar com `npx tsc --noEmit` que os novos campos são aceitos sem erro.

## 2. Formulário de equipe

- [x] 2.1 Remover o campo `descricao` do `formSchema` e o `FormField` de Descrição em `src/components/custom/dashboard/equipe/form-equipe.tsx`, ajustando os toasts de sucesso/erro para não usarem `values.descricao`; verificar no navegador que o formulário não exibe mais o input de Descrição e que criar/editar não envia `descricao`.
- [x] 2.2 Adicionar o estado `responsavelId` e um `Select` de "Responsável" cujas opções são os catequistas de `selectedCarismas` (por `pessoa.id`); exigir a escolha para salvar e limpar `responsavelId` quando o responsável for removido da seleção de catequistas; verificar no navegador que salvar sem responsável exibe a validação e que remover o responsável bloqueia o salvamento.
- [x] 2.3 Adicionar o campo numérico `numeroEquipeNaComunidade`, inicializado com `equipe?.numeroEquipeNaComunidade ?? 1` e validado como inteiro positivo (`z.coerce.number().int().positive()`); verificar no navegador que o valor inicia em `1` e que valores não inteiros ou menores que `1` bloqueiam o submit.
- [x] 2.4 Mesclar `responsavelId` e `numeroEquipeNaComunidade` no objeto enviado por `handleFormSubmit`, preservando `pessoasComCarismaEquipeId` e `paroquias`; verificar no DevTools que o corpo contém os novos campos e não contém `descricao`.
- [x] 2.5 Adicionar cobertura Cypress para o formulário: verificar a ausência do input de Descrição, a validação sem responsável, o valor padrão `1` do número e a limpeza do responsável ao removê-lo da seleção; verificar que o spec passa com `npx cypress run --spec cypress/e2e/equipe-paroquias.cy.ts`.

## 3. Payload e proxies de equipe

- [x] 3.1 Atualizar `src/app/api/ambrosio/equipe/route.ts` para montar o corpo do `POST` com `tipoEquipeId`, `observacao`, `responsavelId`, `numeroEquipeNaComunidade`, `pessoas` e `paroquias`, sem `descricao`; verificar no DevTools que o proxy repassa os novos campos.
- [x] 3.2 Atualizar `src/app/api/ambrosio/equipe/[id]/route.ts` para montar o corpo do `PATCH` com os mesmos campos, sem `descricao`; verificar que a edição envia `responsavelId` e `numeroEquipeNaComunidade`.
- [x] 3.3 Adicionar cobertura Cypress para os payloads de criação e edição: verificar que `POST`/`PATCH` incluem `responsavelId` e `numeroEquipeNaComunidade`, mantêm `pessoas` e `paroquias` e não incluem `descricao`; verificar que o spec passa com `npx cypress run --spec cypress/e2e/equipe-paroquias.cy.ts`.

## 4. Listagem e detalhe

- [x] 4.1 Atualizar `src/components/custom/dashboard/equipe/list-equipe.tsx` para exibir a descrição gerada, o responsável (resolvido a partir de `responsavelId` quando disponível) e `numeroEquipeNaComunidade`; verificar no navegador que a listagem mostra os novos dados.
- [x] 4.2 Atualizar `src/app/dashboard/equipes/[id]/page.tsx` para exibir responsável e número da equipe no detalhe e pré-selecionar `responsavelId`/`numeroEquipeNaComunidade` ao abrir a edição; verificar no navegador uma equipe com e sem número informado.
- [x] 4.3 Adicionar cobertura Cypress para a listagem e o detalhe: verificar a exibição da descrição gerada, do responsável e do número, e a pré-seleção na edição; verificar que o spec passa com `npx cypress run --spec cypress/e2e/equipe-paroquias.cy.ts`.

## 5. Integração e verificação final

- [x] 5.1 Rodar `npm run lint` e verificar que não há erros novos.
- [x] 5.2 Rodar `npm run build` e verificar que a aplicação compila sem erros de tipo.
- [x] 5.3 Executar o fluxo completo no navegador: criar uma equipe com catequistas, responsável, número e paróquias, editar e salvar, conferir que a descrição gerada aparece na listagem/detalhe e que os catequistas e paróquias existentes foram preservados.
- [x] 5.4 Confirmar no DevTools/Network que o payload de criação/edição não contém `descricao` e inclui `responsavelId`, `numeroEquipeNaComunidade`, `pessoas` e `paroquias`.

## Workflow follow-up

- Arquivar a change após a revisão e sincronizar as specs de `equipes`.
- Verificar o resultado arquivado com `openspec validate --specs`.
