# Tasks

## 1. Carregamento de paróquias e dependência

- [x] 1.1 Estender `src/hooks/useEquipeConfigurations.ts` para buscar `GET /api/ambrosio/paroquia` em paralelo com tipos de equipe e carismas, retornando `paroquias: Paroquia[]` e mantendo `isLoading`/`error`; verificar com `npx tsc --noEmit` e no navegador que as páginas de equipe carregam a lista.
- [x] 1.2 Confirmar que `neocatecumenal` resolve para `2.6.18` ou superior e que `Equipe.paroquias` está disponível; verificar com `npm ls neocatecumenal` e `npx tsc --noEmit`.

## 2. Tabela de paróquias no formulário

- [x] 2.1 Adicionar ao `EquipeForm` a prop `paroquias: Paroquia[]` e o estado `selectedParoquias`, inicializado com `equipe?.paroquias?.map((p) => p.id) ?? []`; verificar na edição que as paróquias vinculadas começam marcadas.
- [x] 2.2 Renderizar a seção "Paróquias atendidas" após os campos da equipe e antes de "Catequistas Disponíveis", com uma `Table` contendo as colunas Paróquia, Diocese e Selecionar e um checkbox por linha; verificar em `/dashboard/equipes/novo` que todas as paróquias do proxy aparecem.
- [x] 2.3 Exibir estado vazio quando a lista de paróquias estiver vazia e um `Alert` de erro quando o carregamento falhar, desabilitando o botão Salvar nesse caso; verificar os dois cenários com interceptação no navegador.
- [x] 2.4 Bloquear o submit e exibir toast de validação quando `selectedParoquias` estiver vazio; verificar que nenhuma requisição é enviada.
- [x] 2.5 Inicializar `selectedCarismas` na edição cruzando `equipe.pessoas` com `pessoasComCarismaEquipe` por `pessoa.id`; verificar que a tabela de catequistas selecionados já aparece preenchida e que o `PATCH` mantém os ids existentes.
- [x] 2.6 Exportar `getCidadeLabel` de `src/lib/clero.ts` e adicionar a coluna Cidade/UF na tabela de paróquias do formulário, com fallback "Não informada"; verificar no navegador uma paróquia com cidade/UF.
- [x] 2.7 Aplicar `text-sm` à tabela de paróquias e ampliar o container do formulário de `max-w-xl` para `max-w-3xl`; verificar no navegador que a tabela e os campos ficaram mais largos.

## 3. Payload e proxies de equipe

- [x] 3.1 Incluir `paroquias: selectedParoquias` no objeto enviado por `handleFormSubmit`, preservando `pessoasComCarismaEquipeId`; verificar no DevTools que o corpo contém os dois arrays.
- [x] 3.2 Atualizar `src/app/api/ambrosio/equipe/route.ts` para incluir `paroquias: reqBody.paroquias` no body do `POST` ao Ambrosio; verificar que o proxy repassa o array numérico sem transformação.
- [x] 3.3 Atualizar `src/app/api/ambrosio/equipe/[id]/route.ts` para incluir `paroquias: data.paroquias` no body do `PATCH`; verificar que a edição envia o conjunto completo de ids.
- [x] 3.4 Atualizar `src/app/dashboard/equipes/novo/page.tsx` e `src/app/dashboard/equipes/[id]/page.tsx` para consumir `paroquias` do hook e usar o tipo `Equipe` da lib no estado/prop da equipe; verificar que criação e edição compilam e recebem a lista.

## 4. Detalhe da equipe

- [x] 4.1 Atualizar `src/app/dashboard/equipes/[id]/page.tsx` para exibir uma tabela somente leitura "Paróquias atendidas" com `descricao` e diocese de `equipe.paroquias`, incluindo estado vazio quando não houver vínculos; verificar no navegador com uma equipe com e sem paróquias.
- [x] 4.2 Adicionar a coluna Cidade/UF na tabela de paróquias do detalhe, com o mesmo fallback "Não informada"; verificar no navegador uma equipe com cidade/UF.

## 5. Testes

- [x] 5.1 Adicionar cobertura Cypress para a tabela de paróquias e a validação sem seleção: interceptar `GET /api/ambrosio/paroquia`, verificar as linhas, tentar salvar sem seleção e confirmar que nenhum `POST` é enviado.
- [x] 5.2 Adicionar cobertura Cypress para criação e edição: selecionar paróquias, submeter e verificar que `POST`/`PATCH` enviam `paroquias` com ids numéricos; na edição, verificar a pré-seleção a partir de `GET /api/ambrosio/equipe/:id`.
- [x] 5.3 Adicionar cobertura Cypress para o detalhe da equipe com e sem paróquias; verificar que os testes passam com `npx cypress run --spec cypress/e2e/equipe-paroquias.cy.ts`.
- [x] 5.4 Atualizar a cobertura Cypress para verificar cidade/UF na tabela do formulário e do detalhe, além da classe `text-sm` e do container ampliado; verificar que o spec passa.

## 6. Integração e verificação final

- [x] 6.1 Rodar `npm run lint` e verificar que não há erros novos.
- [x] 6.2 Rodar `npm run build` e verificar que a aplicação compila sem erros de tipo.
- [x] 6.3 Executar o fluxo completo no navegador: criar uma equipe com catequistas e paróquias, editar a seleção de paróquias, salvar e conferir que os catequistas existentes foram preservados e que o detalhe mostra as paróquias.
- [x] 6.4 Confirmar que o payload de criação/edição mantém `pessoasComCarismaEquipeId`, inclui `paroquias` como `number[]` e não altera os demais campos; verificar no DevTools/Network.

## Workflow follow-up

- Arquivar a change após a revisão e sincronizar as specs de `equipes`.
- Verificar o resultado arquivado com `openspec validate --specs`.
