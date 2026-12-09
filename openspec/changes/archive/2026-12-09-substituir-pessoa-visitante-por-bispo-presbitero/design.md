# Design

## Context

Ver `proposal.md` — Why. O backend do Ambrosio já expõe `POST/GET/PATCH/DELETE /bispo` e `/presbitero`, e a listagem `GET /pessoa` passou a devolver `origem` `PESSOA`, `BISPO` ou `PRESBITERO`. A lib `neocatecumenal@2.6.17` já está instalada em `node_modules`, mas `package.json` ainda declara `^2.5.1`; ela exporta `Bispo`, `Presbitero`, `TituloEclesialBispoEnum`, `FuncaoParoquialPresbiteroEnum` e `TipoTelefoneEnum` (e ainda mantém `PessoaVisitante`, que o frontend deixará de usar).

O repositório usa páginas cliente com `useEffect` para buscar proxies locais em `src/app/api/ambrosio/*`, que leem o token do cookie `token` e repassam ao Ambrosio. Formulários usam `react-hook-form` + `zod`; selects de vínculo usam Popover + Command; detalhes usam `Card` + `LabelData`; exclusão usa `AlertDialog`; feedback usa `useToast`. A listagem atual (`src/lib/pessoa-listagem.ts` e `list-pessoa.tsx`) é uma união discriminada por `origem` com `Pessoa` e `PessoaVisitante`, e precisa ser reescrita.

O envelope do backend é `{ server, total, page, limit, data }` para listas e itens únicos, inclusive `POST` e `GET /:id`. `DELETE` responde `204` sem corpo.

## Goals / Non-Goals

**Goals:**

- Substituir integralmente o fluxo de pessoa visitante por bispo e presbítero, sem referências residuais.
- Manter o padrão de rotas por recurso, proxies autenticados, formulários e páginas de detalhe já usados no projeto.
- Preservar o envelope `data` do backend na camada de proxy e na listagem.
- Implementar edição por diff (`PATCH` com apenas campos alterados) e exclusão física (`DELETE`).
- Deixar a autorização exclusivamente com o backend, exibindo `401`/`403` ao usuário sem duplicar a matriz de permissões no frontend.

**Non-Goals:**

- Alterar o backend, criar listagens de bispo/presbítero ou fluxo de CPF para clero.
- Reproduzir a projeção automática de clero do `POST /pessoa`; o frontend apenas exibe o que `GET /pessoa` retorna.
- Migrar dados antigos de `pessoaVisitante` ou manter compatibilidade com `/pessoa-visitante`.
- Criar uma tela intermediária de escolha de tipo; a escolha acontece no dialog.

## Decisions

**1. Rotas em `/dashboard/bispos/*` e `/dashboard/presbiteros/*`.**
O projeto organiza recursos em `/dashboard/<plural>/novo` e `/dashboard/<plural>/[id]` (`dioceses`, `paroquias`, `pessoas`). Usar `/dashboard/bispos/novo`, `/dashboard/bispos/[id]`, `/dashboard/presbiteros/novo` e `/dashboard/presbiteros/[id]` mantém esse padrão e evita uma rota de topo (`/bispo/novo`) sem o prefixo do dashboard. Alternativa considerada: `/dashboard/pessoas/bispos/...` — descartada por aninhar recursos independentes sob pessoas e dificultar a navegação por origem.

**2. Proxies preservam o envelope do backend.**
`POST /api/ambrosio/bispo` e `POST /api/ambrosio/presbitero` devolvem o envelope recebido; `GET`/`PATCH` em `[id]` também devolvem o envelope; `DELETE` repassa `204` sem corpo. Assim o frontend lê sempre `body.data`, alinhado ao contrato descrito na tarefa e à listagem `GET /pessoa`. Alternativa considerada: desembrulhar `data` como o proxy de `pessoa/[id]` — descartada porque criaria dois formatos de resposta para o mesmo tipo de recurso e divergiria do contrato do backend.

**3. Um formulário por entidade, com modo criação/edição.**
`BispoForm` e `PresbiteroForm` são componentes separados porque os campos, enums e vínculos diferem. Ambos recebem `registro?` e `onSuccess?`; sem registro, fazem `POST`; com registro, fazem `PATCH` por diff. As páginas de detalhe renderizam o formulário em modo edição ao acionar "Editar". Alternativa considerada: um formulário genérico parametrizado — descartada por aumentar a complexidade de tipos e validações sem reduzir duplicação relevante.

**4. Datas e campos opcionais no payload.**
`dataNascimento` é um `<input type="date">`; no `POST`, string vazia é omitida e uma data preenchida vira `YYYY-MM-DD` (ou ISO completo). No `PATCH`, o formulário compara os valores atuais com o registro carregado e envia somente os campos alterados. `dioceseId`/`paroquiaId` são omitidos quando vazios no `POST` e enviados como `null` quando limpos no `PATCH`. Campos de texto opcionais limpos no `PATCH` são enviados como `null` para permitir a limpeza; se o backend recusar `null` nesses campos, o fallback é omiti-los e registrar a limitação. Nunca são enviados `cpf`, `externalId`, `pessoaId`, `ativo`, `tipo`, `descricao`, auditoria, `dataOrdenacaoEpiscopal` ou `dataPosseDiocese`.

**5. Listagem com união discriminada pelas três origens.**
`src/lib/pessoa-listagem.ts` passa a exportar `PessoaComCpfListagem`, `BispoListagem`, `PresbiteroListagem`, a união `PessoaListagem` e type guards (`isBispo`, `isPresbitero`). A listagem usa `origem` para decidir campos e rota: `PESSOA` → `/dashboard/pessoas/:id`, `BISPO` → `/dashboard/bispos/:id`, `PRESBITERO` → `/dashboard/presbiteros/:id`. A chave continua `${origem}-${id}`. A deduplicação de clero projetado a partir de pessoa é responsabilidade do backend; o frontend apenas renderiza o que recebe. Alternativa considerada: filtrar clero da listagem — descartada porque a tarefa exige que bispos e presbíteros apareçam e sejam navegáveis.

**6. Dialog de escolha no próprio formulário de pessoa.**
`CadastrarSemCpfDialog` usa os primitivos `Dialog` já existentes, com título "Cadastrar pessoa sem CPF" e dois botões que fazem `router.push` para as rotas de bispo e presbítero. O acionador substitui o `Link` atual abaixo do campo "CPF" em `form-pessoa.tsx`. O dialog pode ser fechado por cancelar, Escape ou clique fora, sem navegação. Alternativa considerada: botão na `PageSubtitle` — descartada porque o requisito é manter o ponto de entrada abaixo do CPF.

**7. Autorização exclusivamente no backend, sem checagem de perfil no cliente.**
O frontend não consulta `useUser()` nem oculta o acionador "Cadastrar sem CPF", o cadastro, a edição ou a exclusão com base em `ADMIN`/`SECRETARIA_CNC`. As ações são exibidas e o backend decide, respondendo `401`/`403`; o frontend apenas exibe a mensagem retornada via toast. Isso evita duplicar a matriz de permissões e divergir do backend. Alternativa considerada: esconder ações por papel no cliente — descartada porque o backend já é a fonte de verdade e a checagem local exigiria carregar o usuário e manter uma cópia das regras de autorização.

**8. Remoção física do fluxo antigo.**
São removidos `src/app/dashboard/pessoas/visitante/novo/page.tsx`, `src/components/custom/dashboard/pessoa/form-pessoa-visitante.tsx`, `src/app/api/ambrosio/pessoa-visitante/route.ts` e os tipos/mocks/testes de pessoa visitante. A capability `pessoa-visitante` é retirada via delta `REMOVED Requirements` e `.openspec.yaml` com `retire_capabilities: true`. A dependência é atualizada para `neocatecumenal@^2.6.17` (versão já instalada localmente).

**9. Tratamento de erros e estados.**
Formulários usam toast para `201`/`200`, `400` (mensagem do backend), `401`/`403` (falta de permissão) e demais erros. Páginas de detalhe tratam `404` (não encontrado), `406` (id inválido), `401`/`403` e falha de conexão. `DELETE 204` não tenta ler JSON. Enquanto carregam, páginas usam `SkeletonLoading`.

## Risks / Trade-offs

- [Proxies com formatos de resposta diferentes dos existentes] → Todos os novos proxies preservam o envelope e as páginas leem `data`; os testes de integração cobrem `POST`, `GET`, `PATCH` e `DELETE`.
- [Backend recusar `null` em campos de texto opcionais no `PATCH`] → Enviar `null` somente para os campos alterados; se houver `400`, o fallback documentado é omitir o campo e registrar a limitação para ajuste no backend.
- [Frontend exibir ações que o backend vai bloquear] → Comportamento intencional: a autorização fica no backend, e o usuário sem permissão recebe toast com o `401`/`403` retornado.
- [Registros `PESSOA` sem `situacaoReligiosa`] → Manter o comportamento atual da listagem e exibir o campo apenas quando existir, sem acessar dados de clero no ramo errado.
- [Ids coincidentes entre pessoa, bispo e presbítero] → Chave `${origem}-${id}` e navegação por origem.
- [Lib `neocatecumenal` ainda exportar `PessoaVisitante`] → O frontend simplesmente deixa de importar o tipo; a remoção da lib é responsabilidade dela.
- [Diferença entre a versão declarada e a instalada] → Atualizar `package.json` e `package-lock.json` para `^2.6.17` e validar com `npm ls`.

## Migration Plan

1. Atualizar `neocatecumenal` para `^2.6.17` e confirmar que `npm ls` resolve a versão.
2. Remover os arquivos e referências de pessoa visitante.
3. Adicionar proxies, formulários, dialog, páginas de criação/detalhe e tipos de listagem.
4. Ajustar `form-pessoa.tsx`, `list-pessoa.tsx` e `pessoa/page.tsx`.
5. Rodar `npm run lint` e `npm run build`; validar os fluxos de criação, edição, exclusão e listagem.
6. Deploy e rollback são atômicos com o commit; não há migração de dados local. Reverter o commit restaura o fluxo antigo, que deixará de funcionar contra o backend novo — o rollback deve ser coordenado com o backend.

## Open Questions

Nenhuma pendente que altere specs, abordagem ou tarefas.
