# Design

## Context

Ver `proposal.md` — Why. O backend já aceita `paroquias: number[]` em `CreateEquipeDto` e `UpdateEquipeDto`, com `ArrayNotEmpty`, `ArrayUnique` e ids positivos; o serializer de `GET /equipe/:id` devolve `paroquias` como array de objetos `Paroquia`. O frontend atual envia apenas `descricao`, `observacao`, `tipoEquipe` e `pessoasComCarismaEquipeId`; os proxies `src/app/api/ambrosio/equipe/route.ts` e `[id]/route.ts` montam o body sem `paroquias`, então o backend rejeita o salvamento com `400`.

A interface `Equipe` da lib `neocatecumenal` já declara `paroquias: Paroquia[]` na versão `2.6.18`, então o frontend pode usar o tipo da lib diretamente. O formulário `EquipeForm` já concentra o estado de catequistas selecionados (`selectedCarismas`), a busca de catequistas e o submit para POST/PATCH. As páginas `/dashboard/equipes/novo` e `/dashboard/equipes/[id]` compartilham o hook `useEquipeConfigurations`, que carrega tipos de equipe e carismas em paralelo. O proxy `GET /api/ambrosio/paroquia` já existe e devolve o envelope `{ data: Paroquia[] }`.

A spec atual de `equipes` exige que a tabela de catequistas selecionados fique abaixo do botão Salvar; essa posição deve ser preservada.

## Goals / Non-Goals

**Goals:**

- Listar todas as paróquias no formulário de equipe e permitir selecionar as atendidas.
- Enviar `paroquias` como array de ids numéricos no POST e no PATCH, com ao menos uma selecionada.
- Pré-selecionar as paróquias vinculadas na edição.
- Exibir as paróquias atendidas no detalhe da equipe.
- Preservar integralmente o fluxo de catequistas e a posição da tabela de selecionados.

**Non-Goals:**

- Alterar o backend ou o contrato de `paroquias`.
- Paginar, ordenar ou filtrar a tabela de paróquias; a lista é exibida integralmente.
- Exibir paróquias na listagem de equipes.
- Alterar permissões, o fluxo de catequistas ou o layout além do necessário para a nova tabela.

## Decisions

**1. Estender `useEquipeConfigurations` para carregar as paróquias.**
O hook já é o ponto único de carregamento das duas páginas de equipe. Ele passa a buscar `GET /api/ambrosio/paroquia` em paralelo com tipos de equipe e carismas, devolvendo `paroquias: Paroquia[]` e mantendo `isLoading`/`error`. Alternativa considerada: buscar paróquias dentro do `EquipeForm` — descartada por duplicar carregamento e estado de erro em criação e edição.

**2. Usar o tipo `Equipe` da lib.**
A versão `2.6.18` de `neocatecumenal` já declara `paroquias: Paroquia[]` em `Equipe`, então o estado da página de edição, o prop `equipe` do formulário e a tabela do detalhe usam o próprio tipo da lib. Alternativa considerada: manter um tipo local `EquipeComParoquias` — descartada porque duplicaria um contrato que a lib já fornece.

**3. Tabela de paróquias com checkbox por linha, posicionada após os campos da equipe.**
A seção "Paróquias atendidas" fica depois de Descrição/Tipo/Observação e antes de "Catequistas Disponíveis". Cada linha mostra `descricao`, cidade/UF (`endereco.cidade.nome` e `endereco.cidade.estado.sigla`) e a diocese, com um checkbox nativo controlado. A tabela usa `text-sm` e o container do formulário passa de `max-w-xl` para `max-w-3xl` para acomodar as colunas. A tabela de catequistas selecionados continua abaixo do botão Salvar, preservando a spec anterior. Alternativa considerada: multi-select/combobox — descartada porque o requisito pede uma tabela com todas as paróquias e a seleção visual é mais direta.

**4. Estado `selectedParoquias` separado, mesclado no submit.**
O formulário mantém `selectedParoquias: number[]`, inicializado com `equipe?.paroquias?.map((p) => p.id) ?? []`. Marcar/desmarcar atualiza esse estado. Em `handleFormSubmit`, o payload recebe `paroquias: selectedParoquias` junto de `pessoasComCarismaEquipeId`. Se o array estiver vazio, o formulário exibe toast de validação e não envia a requisição. Alternativa considerada: campo `paroquias` no schema zod com `form.setValue` — descartada para manter o mesmo padrão de `selectedCarismas` e evitar validação prematura antes do merge.

**5. Proxies apenas repassam `paroquias`.**
`POST /api/ambrosio/equipe` e `PATCH /api/ambrosio/equipe/[id]` incluem `paroquias: reqBody.paroquias` no body enviado ao Ambrosio. O backend espera ids numéricos, então não há transformação para `{ id }` como em `pessoas`. Alternativa considerada: montar `paroquias: [{ id }]` — descartada porque o DTO do backend declara `number[]`.

**6. Detalhe da equipe com tabela somente leitura.**
A página `/dashboard/equipes/[id]` passa a exibir "Paróquias atendidas" em uma `Table` com `descricao`, cidade/UF e diocese, usando `equipe.paroquias`. Quando o array estiver vazio, exibe estado vazio. Alternativa considerada: não exibir no detalhe — descartada porque o usuário precisa revisar o vínculo sem abrir a edição.

**7. Erro de carregamento de paróquias bloqueia o submit.**
Se `GET /api/ambrosio/paroquia` falhar, o formulário exibe um `Alert` e desabilita o botão Salvar, pois o backend exige ao menos uma paróquia e o usuário não teria como selecioná-la. Erros de salvamento (`400`, `403`, `404`) continuam exibidos via toast com a mensagem do backend.

**8. Inicializar os catequistas selecionados na edição.**
Para que salvar apenas a seleção de paróquias não apague os catequistas da equipe, o `EquipeForm` inicializa `selectedCarismas` cruzando `equipe.pessoas` com `pessoasComCarismaEquipe` por `pessoa.id`. Assim a tabela de selecionados já aparece preenchida e o `PATCH` reenvia os ids existentes. Alternativa considerada: deixar `selectedCarismas` vazio na edição — descartada porque o proxy envia `pessoas: []` e o backend removeria os vínculos ao salvar paróquias.

## Risks / Trade-offs

- [Backend exige `paroquias` não vazio] → O formulário valida antes do submit; equipes legadas sem vínculo precisam selecionar ao menos uma paróquia na primeira edição.
- [Lista de paróquias grande] → A tabela lista todas as paróquias, sem paginação (fora de escopo); o carregamento usa o `isLoading` existente e a tabela é simples.
- [Tabela mais larga em telas pequenas] → A `Table` já tem `overflow-auto`; o container `max-w-3xl` mantém a leitura e permite rolagem horizontal quando necessário.
- [Versão da lib sem `Equipe.paroquias`] → Manter `neocatecumenal` resolvida em `2.6.18` ou superior e validar com `npm ls neocatecumenal`.
- [Resposta de `GET /equipe/:id` pode vir sem `paroquias` em versões antigas] → O formulário e o detalhe usam `equipe.paroquias ?? []`, exibindo estado vazio.
- [Erro de escopo/permissão ao vincular paróquia] → O backend responde `403`/`404`; o formulário mantém os dados e exibe a mensagem retornada.
- [Regressão no fluxo de catequistas] → A tabela de paróquias é adicionada sem alterar `selectedCarismas`, a busca, a remoção ou o merge de `pessoasComCarismaEquipeId`; a tabela de selecionados permanece abaixo do Salvar.

## Migration Plan

1. Estender o hook para carregar as paróquias e usar o tipo `Equipe` da lib.
2. Adicionar a tabela e o estado de paróquias ao `EquipeForm`, com validação de ao menos uma.
3. Incluir `paroquias` nos proxies POST/PATCH.
4. Ajustar as páginas de criação/edição para passar as paróquias e usar o tipo `Equipe` da lib.
5. Exibir a tabela de paróquias no detalhe.
6. Validar com lint, build e Cypress.
7. Não há migração de dados local; o backend já possui os vínculos. O rollback do frontend volta a falhar no salvamento contra o backend novo, então deve ser coordenado.

## Open Questions

Nenhuma pendente que altere specs, abordagem ou tarefas.
