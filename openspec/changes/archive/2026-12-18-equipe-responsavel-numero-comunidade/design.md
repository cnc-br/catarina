# Design

## Context

Ver `proposal.md` — Why. O contrato atual do Ambrosio passou a exigir `responsavelId` e a ignorar `descricao` em `POST /equipe` e `PATCH /equipe/:id`, além de aceitar `numeroEquipeNaComunidade` opcional. O `EquipeForm` (`src/components/custom/dashboard/equipe/form-equipe.tsx`) hoje monta `descricao` a partir de um input, mantém `selectedCarismas` (catequistas) e `selectedParoquias` (paróquias) e envia o payload via os proxies `src/app/api/ambrosio/equipe/route.ts` e `[id]/route.ts`, que também incluem `descricao`.

A interface `Equipe` da lib `neocatecumenal` (versão publicada `2.6.23`) declara `id`, `descricao`, `tipoEquipe`, `pessoas`, `observacao`, `paroquias`, `createdAt` e `updatedAt`, mas não `responsavelId` nem `numeroEquipeNaComunidade`. O responsável, pelo contrato do backend, precisa estar na lista `pessoas` enviada, ter vínculo ativo com uma comunidade e estar no escopo do usuário; o front não tem como avaliar vínculo/escopo, então apenas restringe a escolha às pessoas já selecionadas e deixa a validação final para o backend.

A listagem (`list-equipe.tsx`) e o detalhe (`src/app/dashboard/equipes/[id]/page.tsx`) já exibem `equipe.descricao`, que passa a vir gerada pelo backend. Os testes Cypress existentes em `cypress/e2e/equipe-paroquias.cy.ts` preenchem o input de descrição e precisam ser ajustados.

## Goals / Non-Goals

**Goals:**

- Remover a montagem/envio de `descricao` e enviar `responsavelId` e `numeroEquipeNaComunidade`.
- Restringir a escolha do responsável às pessoas selecionadas como catequistas e exigir a escolha para salvar.
- Exibir a descrição gerada, o responsável e o número da equipe na listagem e no detalhe.
- Pré-selecionar responsável e número na edição.
- Preservar integralmente o fluxo de catequistas e de paróquias.

**Non-Goals:**

- Gerar a descrição no front ou alterar o backend.
- Validar vínculo ativo com comunidade ou escopo do usuário no front.
- Alterar a seleção de catequistas/paróquias, permissões ou layout além do necessário.

## Decisions

**1. Tipo estendido local para `Equipe`.**
Como a lib publicada não declara os novos campos, o front define um tipo local que estende `Equipe` com `responsavelId?: number` e `numeroEquipeNaComunidade?: number`, usado no estado da página de edição, no prop `equipe` do formulário e na listagem/detalhe. Alternativa considerada: aguardar uma nova versão da `neocatecumenal` — descartada porque a versão publicada mais recente (`2.6.23`) ainda não contém os campos e isso bloquearia a entrega; quando a lib for atualizada, o tipo local pode ser removido.

**2. Responsável escolhido em um `Select` restrito às pessoas selecionadas.**
O formulário adiciona um `Select` de "Responsável" cujas opções são os catequistas de `selectedCarismas` (por `pessoa.id`), posicionado após a seção "Catequistas Disponíveis" para que o usuário selecione os membros primeiro e só então escolha o responsável. O estado `responsavelId` é separado e mesclado no payload. Se o responsável for removido da seleção de catequistas, `responsavelId` é limpo e o submit fica bloqueado. Alternativa considerada: um segundo campo de busca de pessoas — descartada porque o backend exige que o responsável esteja em `pessoas`, e oferecer pessoas fora da seleção só geraria erro.

**3. Número da equipe como input numérico com validação zod.**
O formulário adiciona um campo numérico `numeroEquipeNaComunidade`, posicionado como o último input do formulário (logo abaixo do responsável), inicializado com `equipe?.numeroEquipeNaComunidade ?? 1` e validado como inteiro positivo.

**4. Remover o campo `descricao` do schema e do formulário.**
O `formSchema` deixa de ter `descricao` e o input correspondente é removido. Os toasts de sucesso/erro passam a usar um rótulo derivado (por exemplo, a descrição retornada ou um texto fixo) em vez de `values.descricao`. Alternativa considerada: manter o input desabilitado — descartada porque o valor seria ignorado pelo backend e confundiria o usuário.

**5. Proxies repassam os novos campos e removem `descricao`.**
`POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/[id]` passam a montar o corpo com `tipoEquipeId`, `observacao`, `responsavelId`, `numeroEquipeNaComunidade`, `pessoas` e `paroquias`, sem `descricao`. A `observacao` é preservada porque o formulário ainda a coleta e o backend continua aceitando o campo; removê-la seria uma regressão. Alternativa considerada: manter `descricao` no corpo — descartada porque o backend a ignora e o requisito é que o front não a monte.

**6. Exibir a descrição gerada, o responsável e o número.**
A listagem e o detalhe continuam exibindo `equipe.descricao` (agora gerada) e passam a mostrar o responsável (nome da pessoa cujo id é `responsavelId`, quando disponível na lista de pessoas) e `numeroEquipeNaComunidade`. Quando o responsável não puder ser resolvido a partir dos dados carregados, exibir o id ou um fallback. Alternativa considerada: não exibir o responsável — descartada porque o requisito pede a exibição dos novos campos.

**7. Erros do backend exibidos via toast.**
Mantém-se o tratamento atual: `400` mostra `data.message`, `403`/`401` mostram a mensagem de permissão e os demais status usam `statusText`. O formulário mantém os dados preenchidos após erro. Alternativa considerada: mapear mensagens específicas por campo — descartada para não acoplar o front às mensagens do backend.

## Risks / Trade-offs

- [Lib `neocatecumenal` sem os novos campos] → Usar tipo estendido local e remover quando a lib for atualizada; validar com `npx tsc --noEmit`.
- [Responsável fora de `pessoas` por edição concorrente] → O backend responde `400`/`403`/`404`; o formulário exibe a mensagem e mantém os dados.
- [Descrição gerada acima de 200 caracteres] → O backend responde `400`; o front apenas exibe a mensagem, sem truncar.
- [Regressão no fluxo de catequistas/paróquias] → As mudanças adicionam `responsavelId`/`numeroEquipeNaComunidade` e removem `descricao` sem alterar `selectedCarismas`, `selectedParoquias` nem o merge de `pessoasComCarismaEquipeId`/`paroquias`.
- [Testes Cypress desatualizados] → Ajustar `cypress/e2e/equipe-paroquias.cy.ts` para não preencher descrição e para selecionar responsável/número.

## Migration Plan

1. Adicionar o tipo estendido local de `Equipe` com os novos campos.
2. Ajustar o `EquipeForm`: remover `descricao`, adicionar `responsavelId` e `numeroEquipeNaComunidade`, com validação e merge no payload.
3. Atualizar os proxies POST/PATCH para enviar os novos campos e remover `descricao`.
4. Ajustar listagem e detalhe para exibir descrição gerada, responsável e número, e pré-selecionar na edição.
5. Atualizar os testes Cypress e validar com lint, build e Cypress.
6. Não há migração de dados local; o backend já possui os novos campos. O rollback do frontend volta a falhar contra o backend novo, então deve ser coordenado.

## Open Questions

Nenhuma pendente que altere specs, abordagem ou tarefas.
