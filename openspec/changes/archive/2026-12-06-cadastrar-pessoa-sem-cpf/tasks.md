# Tasks

## 1. Rota de proxy para pessoa visitante

- [x] 1.1 Criar `src/app/api/ambrosio/pessoa-visitante/route.ts` com `POST` que lê o token do cookie `token`, valida `nome` e `descricao` não vazios, `tipo` em `PADRE`/`BISPO` e o vínculo compatível (`PADRE` com `paroquiaId` e sem `dioceseId`; `BISPO` com `dioceseId` e sem `paroquiaId`), responde `400` sem chamar a API externa quando inválido e repassa `POST {ambrosio}/pessoa-visitante` com `Authorization: Bearer`; verificar com POST de teste: payload válido → `201` com o objeto retornado; tipo/vínculo incompatível → `400`; resposta `401`/`403` do Ambrosio → mesmo status; outro erro externo → mesmo status e mensagem.
- [x] 1.2 Verificar que o path local e externo usam `pessoa-visitante` (com "i"), conforme o controller do Ambrosio, e ajustar qualquer referência ao path incorreto `/pessoa-vistante`.

## 2. Página e formulário de cadastro sem CPF

- [x] 2.1 Criar `src/app/dashboard/pessoas/visitante/novo/page.tsx` como página cliente no padrão de `/dashboard/pessoas/novo`: buscar em paralelo `GET /api/ambrosio/paroquia` e `GET /api/ambrosio/diocese`, exibir `SkeletonLoading` durante o carregamento, sinalizar falha de carregamento das listas e renderizar o formulário; verificar no navegador que as duas listas são carregadas e que a página exibe o título e o botão "Voltar" para `/dashboard/pessoas`.
- [x] 2.2 Criar `src/components/custom/dashboard/pessoa/form-pessoa-visitante.tsx` com react-hook-form + zod: `nome` (2–150), `descricao` (2–255), `tipo` (`PADRE`/`BISPO`), vínculo condicional obrigatório e `superRefine` espelhando as regras do Ambrosio; exibir o `Alert` de aviso sobre uso apenas para pessoas sem CPF no topo; limpar o vínculo ao trocar o tipo.
- [x] 2.3 Implementar o campo de vínculo como combobox (Popover + Command) com busca: listar paróquias (rótulo com diocese e cidade/UF) quando `PADRE` e dioceses (rótulo com cidade/UF) quando `BISPO`; verificar no navegador a troca de tipo, a busca e o bloqueio da submissão quando a lista exigida falhou ao carregar.
- [x] 2.4 Implementar o submit para `POST /api/ambrosio/pessoa-visitante` enviando `nome`, `descricao`, `tipo` e apenas o ID compatível; em sucesso (`201`) exibir toast e redirecionar para `/dashboard/pessoas`; em erro manter os dados preenchidos e exibir toast com a mensagem (`400` do servidor, falta de permissão para `401`/`403`, genérica para os demais). Verificar os cenários de sucesso, validação client-side, erro `400` e falta de permissão.

## 3. Link no cadastro de pessoa com CPF

- [x] 3.1 Adicionar em `src/components/custom/dashboard/pessoa/form-pessoa.tsx`, abaixo do campo "CPF" (após o `FormMessage`), um `Link` do Next para `/dashboard/pessoas/visitante/novo` com texto indicando o cadastro de padre/bispo sem CPF; verificar que o link aparece abaixo do CPF e navega para a nova página, sem alterar validação nem submit do formulário existente.

## 4. Verificação de integração

- [x] 4.1 Rodar `npm run lint` e `npm run build` e verificar que passam sem erros novos.
- [x] 4.2 Executar o fluxo completo no navegador: acessar `/dashboard/pessoas/novo`, clicar no link abaixo do CPF, confirmar o alerta, cadastrar um `PADRE` com paróquia e um `BISPO` com diocese, verificar toast e redirecionamento para `/dashboard/pessoas`, e confirmar que o formulário rejeita vínculo ausente ou incompatível com o tipo.

## 5. Ajuste da listagem de pessoas para o payload unificado

- [x] 5.1 Criar o tipo local `PessoaListagem` como união discriminada por `origem` (`PESSOA` → `Pessoa`; `PESSOA_VISITANTE` → `PessoaVisitante`) e usá-lo em `src/app/dashboard/pessoas/page.tsx` e `src/components/custom/dashboard/pessoa/list-pessoa.tsx`; verificar que o TypeScript compila.
- [x] 5.2 Ajustar `list-pessoa.tsx` para renderizar por `origem`: no ramo `PESSOA`, manter situação religiosa e link de detalhes; no ramo `PESSOA_VISITANTE`, exibir tipo (padre/bispo), vínculo com paróquia ou diocese e badge "Sem CPF", sem acessar `situacaoReligiosa` e sem link de detalhes de pessoa; usar chave `${origem}-${id}`. Verificar no navegador que a listagem renderiza os dois formatos (payload do exemplo com um bispo visitante e uma pessoa) e que a busca por nome funciona para ambos.
- [x] 5.3 Rodar `npm run lint` e `npm run build`, e verificar a listagem com Cypress ou com o payload unificado, confirmando que não há erro ao acessar `/dashboard/pessoas`.