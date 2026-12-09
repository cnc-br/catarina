# Tasks

## 1. Dependência e remoção do fluxo antigo

- [x] 1.1 Atualizar `neocatecumenal` para `^2.6.17` em `package.json`, rodar `npm install` e verificar com `npm ls neocatecumenal` que a versão resolvida é `2.6.17`.
- [x] 1.2 Remover `src/app/dashboard/pessoas/visitante/novo/page.tsx`, `src/components/custom/dashboard/pessoa/form-pessoa-visitante.tsx` e `src/app/api/ambrosio/pessoa-visitante/route.ts`; verificar que `find src -path "*pessoa-visitante*"` não retorna arquivos.
- [x] 1.3 Remover referências a `PESSOA_VISITANTE`, `pessoa-visitante`, `tipoPessoaVisitante`, `PessoaVisitante`, `tipo: "PADRE"`, `tipo: "BISPO"`, `descricao` e `ativo` no contexto de visitante em `src/`, `cypress/` e mocks; verificar com `grep -RIn "PESSOA_VISITANTE\|pessoa-visitante\|tipoPessoaVisitante\|PessoaVisitante" src cypress` que não há resultados.
- [x] 1.4 Confirmar que nenhum link ou `router.push` aponta para `/dashboard/pessoas/visitante`; verificar com `grep -RIn "pessoas/visitante" src` que não há resultados.

## 2. Proxies de bispo e presbítero

- [x] 2.1 Criar `src/app/api/ambrosio/bispo/route.ts` com `POST` autenticado pelo cookie `token` como Bearer, repassando o corpo ao backend e devolvendo o envelope com o status recebido; verificar com payload mínimo (`{ nome: "Dom Pedro" }`) que a resposta preserva `data` e que `400`/`401`/`403`/`404`/`406` são repassados com a mensagem do backend.
- [x] 2.2 Criar `src/app/api/ambrosio/bispo/[id]/route.ts` com `GET`, `PATCH` e `DELETE` autenticados; `GET` e `PATCH` devolvem o envelope, `DELETE` repassa `204` sem tentar ler JSON; verificar os quatro métodos e os erros `401`, `403`, `404` e `406`.
- [x] 2.3 Criar `src/app/api/ambrosio/presbitero/route.ts` com `POST` no mesmo padrão do bispo; verificar com payload mínimo (`{ nome: "Padre João" }`) que a resposta preserva `data` e os erros são repassados.
- [x] 2.4 Criar `src/app/api/ambrosio/presbitero/[id]/route.ts` com `GET`, `PATCH` e `DELETE` no mesmo padrão; verificar os quatro métodos, incluindo `DELETE 204` sem corpo.

## 3. Cadastro, detalhe e edição de bispo

- [x] 3.1 Criar `src/components/custom/dashboard/bispo/form-bispo.tsx` com `react-hook-form` + `zod`: `nome` obrigatório até 100, `email` válido até 100, `funcaoNaDiocese` até 100, `numeroTelefone` até 20, `observacao` até 250, selects de `tituloEclesial` (`TituloEclesialBispoEnum`) e `tipoTelefone` (`TipoTelefoneEnum`), `dataNascimento` como date e `dioceseId` opcional em combobox; verificar validações no navegador.
- [x] 3.2 Implementar no `form-bispo` o payload de criação com apenas os campos aceitos, omitindo vazios e nunca incluindo `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao`, auditoria, `dataOrdenacaoEpiscopal` ou `dataPosseDiocese`; verificar o corpo enviado no DevTools.
- [x] 3.3 Implementar no `form-bispo` o modo edição por `PATCH`, enviando somente os campos alterados e `dioceseId: null` quando a diocese for limpa; verificar os corpos de uma edição de nome e de uma remoção de diocese.
- [x] 3.4 Criar `src/app/dashboard/bispos/novo/page.tsx` que carrega `GET /api/ambrosio/diocese`, exibe `SkeletonLoading`, sinaliza falha da lista sem impedir o cadastro sem diocese e renderiza `BispoForm`; verificar no navegador que a página carrega para qualquer usuário autenticado e que um `403` do backend é exibido como toast no submit.
- [x] 3.5 Criar `src/app/dashboard/bispos/[id]/page.tsx` que consulta `GET /api/ambrosio/bispo/:id`, lê `data`, exibe os campos em `Card`/`LabelData`, trata `404`/`406`/`401`/`403`, alterna para `BispoForm` em edição e oferece exclusão com `AlertDialog` via `DELETE`, tratando `204` sem corpo e redirecionando para `/dashboard/pessoas`; verificar os fluxos de leitura, edição e exclusão.

## 4. Cadastro, detalhe e edição de presbítero

- [x] 4.1 Criar `src/components/custom/dashboard/presbitero/form-presbitero.tsx` com `react-hook-form` + `zod`: `nome` obrigatório até 100, `nomeConhecido` até 100, `email` válido até 100, `numeroTelefone` até 20, `observacao` até 250, selects de `funcaoParoquial` (`FuncaoParoquialPresbiteroEnum`) e `tipoTelefone` (`TipoTelefoneEnum`), `dataNascimento` como date e `paroquiaId` opcional em combobox; verificar validações no navegador.
- [x] 4.2 Implementar no `form-presbitero` o payload de criação com apenas os campos aceitos, omitindo vazios e nunca incluindo `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao` nem auditoria; verificar o corpo enviado no DevTools.
- [x] 4.3 Implementar no `form-presbitero` o modo edição por `PATCH`, enviando somente os campos alterados e `paroquiaId: null` quando a paróquia for limpa; verificar os corpos de uma edição de nome e de uma remoção de paróquia.
- [x] 4.4 Criar `src/app/dashboard/presbiteros/novo/page.tsx` que carrega `GET /api/ambrosio/paroquia`, exibe `SkeletonLoading`, sinaliza falha da lista sem impedir o cadastro sem paróquia e renderiza `PresbiteroForm`; verificar no navegador que a página carrega para qualquer usuário autenticado e que um `403` do backend é exibido como toast no submit.
- [x] 4.5 Criar `src/app/dashboard/presbiteros/[id]/page.tsx` que consulta `GET /api/ambrosio/presbitero/:id`, lê `data`, exibe os campos em `Card`/`LabelData`, trata `404`/`406`/`401`/`403`, alterna para `PresbiteroForm` em edição e oferece exclusão com `AlertDialog` via `DELETE`, tratando `204` sem corpo e redirecionando para `/dashboard/pessoas`; verificar os fluxos de leitura, edição e exclusão.

## 5. Dialog "Cadastrar sem CPF"

- [x] 5.1 Criar `src/components/custom/dashboard/pessoa/cadastrar-sem-cpf-dialog.tsx` usando os primitivos `Dialog`, com título "Cadastrar pessoa sem CPF" e as opções "Bispo" e "Padre (Presbítero)" que navegam para `/dashboard/bispos/novo` e `/dashboard/presbiteros/novo`; verificar que o dialog fecha por cancelar, Escape e clique fora sem navegar.
- [x] 5.2 Substituir em `src/components/custom/dashboard/pessoa/form-pessoa.tsx` o `Link` de `/dashboard/pessoas/visitante/novo` pelo acionador do dialog abaixo do campo "CPF"; verificar que o acionador abre o dialog e que o formulário de pessoa não muda de validação nem de submit.
- [x] 5.3 Garantir que o acionador e as páginas de bispo/presbítero não consultem `useUser`, `ROLE_ADMIN` ou `ROLE_SECRETARIA_CNC` para exibir ou ocultar ações; verificar com `grep -RIn "ROLE_ADMIN\|ROLE_SECRETARIA_CNC\|useUser" src/components/custom/dashboard/pessoa src/app/dashboard/bispos src/app/dashboard/presbiteros` que não há checagem de perfil.
- [x] 5.4 Adicionar cobertura Cypress em `cypress/e2e/bispo-presbitero.cy.ts` para abertura/fechamento do dialog, navegação das duas opções, exibição do dialog para usuário autenticado e toast de `403` ao submeter um cadastro bloqueado, usando `cy.intercept` para as chamadas de apoio; verificar que o spec passa com `npx cypress run --spec cypress/e2e/bispo-presbitero.cy.ts`.

## 6. Listagem unificada

- [x] 6.1 Reescrever `src/lib/pessoa-listagem.ts` com `PessoaComCpfListagem` (`origem: "PESSOA"`), `BispoListagem` (`origem: "BISPO"`), `PresbiteroListagem` (`origem: "PRESBITERO"`), a união `PessoaListagem` e os type guards `isBispo`/`isPresbitero`; verificar que `npx tsc --noEmit` compila.
- [x] 6.2 Atualizar `src/components/custom/dashboard/pessoa/list-pessoa.tsx` para renderizar por origem: `PESSOA` mantém conhecido por e situação religiosa; `BISPO` exibe título eclesial e diocese; `PRESBITERO` exibe função paroquial e paróquia; ambos os cleros exibem badge "Sem CPF"; verificar com um payload de exemplo contendo as três origens.
- [x] 6.3 Atualizar a navegação da listagem para `/dashboard/pessoas/:id`, `/dashboard/bispos/:id` e `/dashboard/presbiteros/:id` conforme a origem, mantendo a chave `${origem}-${id}`; verificar cada link no navegador.
- [x] 6.4 Atualizar `src/app/dashboard/pessoas/page.tsx` para o novo tipo `PessoaListagem`, lendo o array `data` do envelope e mantendo o contador; verificar que a listagem carrega e que a busca por nome funciona nas três origens.
- [x] 6.5 Adicionar cobertura Cypress da listagem em `cypress/e2e/bispo-presbitero.cy.ts` com `cy.intercept` de `GET /api/ambrosio/pessoa` retornando `PESSOA`, `BISPO` e `PRESBITERO`; verificar que as três linhas aparecem, que bispo/presbítero mostram "Sem CPF" e que os links apontam para as rotas corretas.

## 7. Integração e verificação final

- [x] 7.1 Rodar `npm run lint` e verificar que não há erros novos.
- [x] 7.2 Rodar `npm run build` e verificar que a aplicação compila sem erros de tipo.
- [x] 7.3 Executar o fluxo completo no navegador: abrir `/dashboard/pessoas/novo`, acionar "Cadastrar sem CPF", cadastrar um bispo e um presbítero, confirmar toast e redirecionamento para `/dashboard/pessoas`, abrir os detalhes, editar um campo, limpar a diocese/paróquia e excluir um registro.
- [x] 7.4 Confirmar que a listagem usa somente `GET /api/ambrosio/pessoa` e que não há chamadas de listagem para `/bispo` ou `/presbitero`; verificar no DevTools/Network.
- [x] 7.5 Confirmar que nenhum formulário envia `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao` ou campos de auditoria; verificar os corpos de `POST` e `PATCH` no DevTools.
- [x] 7.6 Confirmar que a listagem trata `origem` `PESSOA`, `BISPO` e `PRESBITERO` e que a navegação por origem abre `GET /pessoa/:id`, `GET /bispo/:id` e `GET /presbitero/:id`; verificar no DevTools/Network.
- [x] 7.7 Confirmar que nenhuma tela consulta o papel do usuário para exibir ou ocultar o acionador, o formulário ou as ações de editar/excluir e que respostas `401`/`403` do backend são exibidas via toast; verificar com um usuário autenticado sem permissão de escrita.

## Workflow follow-up

- Arquivar a change após a revisão; o archive deve retirar a capability `pessoa-visitante` (declarada com `retire_capabilities: true`) e criar as capabilities `bispo`, `presbitero`, `pessoa-listagem` e `cadastro-sem-cpf`.
- Verificar o resultado arquivado com `openspec validate --specs`.
