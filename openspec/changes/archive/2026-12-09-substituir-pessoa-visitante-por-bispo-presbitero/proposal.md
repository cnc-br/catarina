# Proposal

## Why

O backend do Ambrosio removeu a rota `/pessoa-visitante`, a tabela `pessoaVisitante`, o enum `tipoPessoaVisitante` e a origem `PESSOA_VISITANTE`. O Catarina ainda expõe a tela, o formulário, o proxy e o tipo de listagem desse fluxo, que passam a falhar com `404` e deixam a listagem de pessoas desatualizada. Em paralelo, o backend passou a oferecer cadastros próprios de bispo (`/bispo`) e presbítero (`/presbitero`), sem CPF, com campos e regras novas.

## What Changes

- **BREAKING**: remover a tela `/dashboard/pessoas/visitante/novo`, o formulário `PessoaVisitanteForm`, o proxy `POST /api/ambrosio/pessoa-visitante`, os tipos locais de `PessoaVisitante` e qualquer referência a `PESSOA_VISITANTE`, `pessoa-visitante` e `tipoPessoaVisitante`.
- Substituir o link "Cadastrar sem CPF" por um dialog `CadastrarSemCpfDialog` com as opções **Bispo** e **Padre (Presbítero)**. O dialog deve poder ser fechado sem navegar e deve ser exibido sem verificação local de perfil; o backend é a fonte de verdade para autorizar a criação.
- Criar as rotas de formulário e detalhe `/dashboard/bispos/novo`, `/dashboard/bispos/[id]`, `/dashboard/presbiteros/novo` e `/dashboard/presbiteros/[id]`, seguindo o padrão de rotas por recurso já usado no projeto.
- Criar os formulários de bispo e presbítero com `react-hook-form` + `zod`, usando os tipos e enums exportados por `neocatecumenal@^2.6.17` (`Bispo`, `Presbitero`, `TituloEclesialBispoEnum`, `FuncaoParoquialPresbiteroEnum`, `TipoTelefoneEnum`).
- Criar os proxies autenticados `POST /api/ambrosio/bispo` e `POST /api/ambrosio/presbitero`, além de `GET`, `PATCH` e `DELETE` em `/api/ambrosio/bispo/[id]` e `/api/ambrosio/presbitero/[id]`, preservando o envelope `data` do backend e tratando `DELETE` `204` sem corpo.
- Enviar somente os campos aceitos pelo backend. Nunca enviar `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao` nem campos de auditoria; não enviar `dataOrdenacaoEpiscopal`/`dataPosseDiocese`.
- Editar com `PATCH` contendo apenas os campos alterados e `null` para limpar `dioceseId`/`paroquiaId`; excluir com `DELETE` e tratar `204`.
- Atualizar a listagem de pessoas para consumir `origem` `PESSOA`, `BISPO` e `PRESBITERO`, navegando para `/dashboard/pessoas/:id`, `/dashboard/bispos/:id` ou `/dashboard/presbiteros/:id` conforme a origem, mantendo busca por nome e a chave `${origem}-${id}`.
- Reaproveitar `GET /api/ambrosio/diocese` e `GET /api/ambrosio/paroquia` para os selects de `dioceseId` e `paroquiaId`.
- Atualizar a dependência `neocatecumenal` de `^2.5.1` para `^2.6.17`.
- Retirar a capability `pessoa-visitante`, cujas sete exigências descrevem comportamento que não existe mais.

## Capabilities

### New Capabilities

- `bispo`: cadastro, consulta, edição e exclusão de bispo sem CPF, com formulário próprio, vínculo opcional a diocese, proxy autenticado e permissões restritas.
- `presbitero`: cadastro, consulta, edição e exclusão de presbítero sem CPF, com formulário próprio, vínculo opcional a paróquia, proxy autenticado e permissões restritas.
- `pessoa-listagem`: listagem unificada de pessoas, bispos e presbíteros por `origem`, com busca por nome, navegação para o detalhe correto e chave estável por origem.
- `cadastro-sem-cpf`: dialog de escolha entre bispo e padre (presbítero) a partir do formulário de pessoa, com fechamento sem navegação e sem checagem local de papel.

### Modified Capabilities

- `pessoa-visitante`: todas as exigências são removidas, pois a rota, a entidade e a origem `PESSOA_VISITANTE` deixaram de existir no backend. A capability é retirada com `retire_capabilities: true`.

## Impact

- **Remoções**: `src/app/dashboard/pessoas/visitante/novo/page.tsx`, `src/components/custom/dashboard/pessoa/form-pessoa-visitante.tsx`, `src/app/api/ambrosio/pessoa-visitante/route.ts`, o conteúdo de `src/lib/pessoa-listagem.ts` e os testes/mocks de pessoa visitante.
- **Alterações**: `src/components/custom/dashboard/pessoa/form-pessoa.tsx` (link vira dialog), `src/components/custom/dashboard/pessoa/list-pessoa.tsx` (três origens), `src/app/dashboard/pessoas/page.tsx` (tipo da listagem), `package.json` e `package-lock.json`.
- **Novos arquivos**: páginas de bispo e presbítero, formulários, componentes de detalhe/edição/exclusão, dialog `CadastrarSemCpfDialog` e as rotas de proxy em `src/app/api/ambrosio/bispo` e `src/app/api/ambrosio/presbitero`.
- **API externa**: `POST/GET/PATCH/DELETE /bispo`, `POST/GET/PATCH/DELETE /presbitero`, `GET /pessoa` com `origem` `PESSOA`/`BISPO`/`PRESBITERO`, `GET /diocese` e `GET /paroquia`.
- **Permissões**: sem checagem de papel no frontend. O backend autoriza leitura, criação, edição e exclusão e responde `401`/`403` quando necessário; o frontend exibe a mensagem retornada.
- **Fora de escopo**: alterar o backend, criar endpoints de listagem de bispos/presbíteros, criar fluxo de CPF para clero, alterar a projeção automática do `POST /pessoa` e migrar dados antigos de `pessoaVisitante`.
