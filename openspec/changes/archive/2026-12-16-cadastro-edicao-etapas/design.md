# Design

## Context

Ver `proposal.md` para a motivação. Estado atual relevante:

- `src/app/dashboard/(configuracoes)/etapas/page.tsx` é um Client Component que faz `GET /api/ambrosio/configuracoes/etapas` com `cache: "no-store"`, normaliza `id`/`descricao`, descarta qualquer outro campo, ordena por `id` e renderiza a lista em `Card`. Não há formulário, botão de edição nem tipo `Etapa` da lib.
- `src/app/api/ambrosio/configuracoes/etapas/route.ts` só implementa `GET`, sem token, e devolve `data.data` (desembrulha o envelope `{ server, total, page, limit, data }` produzido pelo `PaginationInterceptor` do Ambrosio).
- Contrato confirmado no backend (`ambrosio/src/configuracoes/etapas/`):
  - `POST /etapas` — `AuthGuard` + `RoleGuard`, `@RequiredRoles(ADMIN)`, body `CreateEtapaDto` = `{ descricao: string (obrigatória, ≤50), parteEtapa: ParteEtapaEnum }`; retorna a etapa criada dentro do envelope.
  - `PATCH /etapas/:id` — mesmos guards; body `UpdateEtapaDto` = `{ parteEtapa: ParteEtapaEnum (obrigatório), descricao?: string (≤50, `null` inválido) }`; retorna a etapa atualizada no envelope.
  - `GET /etapas` é público e não ordena (`findMany()`); a ordenação por `id` é responsabilidade da página.
  - Não existe rota de exclusão.
- Lib `neocatecumenal` instalada em `2.6.23` exporta `Etapa { id, descricao, parteEtapa }` e `ParteEtapaEnum` (`PRE_CATECUMENATO`, `CATECUMENATO`, `ELEICAO`). O `package.json` declara `^2.6.17`, faixa que já resolve para `2.6.23`.
- Padrões do repositório a seguir: route handlers com `cookies()` + `Authorization: Bearer` e repasse de status/body (ex.: `carismas/[id]/route.ts`); Dialog de edição com `react-hook-form` + `zodResolver` (ex.: `CarismaEditDialog`); refetch da lista via `refreshKey` em `useEffect`.

## Goals / Non-Goals

**Goals:**

- Um único Dialog reutilizado para cadastro e edição, sem duplicar formulário/validação.
- Endpoints separados por recurso: coleção (`POST`) e item (`PATCH /{id}`), no padrão de `pais`/`localidade`/`carismas`.
- Exibir `parteEtapa` na listagem sem perder a ordenação por `id` e o estado de carregamento/erro já existentes.

**Non-Goals:**

- Exclusão de etapas (inexistente no backend).
- Alterar o contrato do `GET /etapas` ou o formato do envelope consumido.
- CRUD de etapas de comunidade (`/comunidade/{id}/etapa`), que é outro domínio.
- Criação de página dedicada `etapas/novo` ou `etapas/[id]`; o Dialog cobre o escopo.

## Decisions

### 1. Dialog único com modo derivado do estado

`EtapaDialog` recebe `etapa: Etapa | null`, `open` e `onOpenChange`. `etapa === null` significa cadastro; caso contrário, edição. O `useEffect` que observa `etapa` faz `form.reset` (vazio ou com os valores atuais), do mesmo modo que `CarismaEditDialog`.

- Alternativa considerada: dois componentes (Create/Edit). Rejeitada por duplicar schema, campos e tratamento de erro para um formulário de dois campos.
- Alternativa considerada: página `etapas/novo` + `etapas/[id]`. Rejeitada pelo pedido explícito de Dialog para algo pequeno.

### 2. Estado do Dialog na página, não em cada linha

A página mantém `etapaEmEdicao: Etapa | null` e `dialogAberto: boolean`. O botão "Nova etapa" chama `abrirCadastro()` (zera `etapaEmEdicao` e abre); a linha chama `abrirEdicao(etapa)`. `onOpenChange(false)` limpa `etapaEmEdicao`. Isso permite um único refetch após sucesso.

- Alternativa considerada: cada item montar seu próprio Dialog. Rejeitada por multiplicar instâncias e estados.

### 3. Schema `zod` com `z.enum(ParteEtapaEnum)`

`etapaFormSchema`: `descricao` com `trim().min(1)` e `max(50)`, `parteEtapa` com `z.enum(ParteEtapaEnum)`. O Select usa uma lista de opções com rótulos em português (`Pré-catecumenato`, `Catecumenato`, `Eleição`) mapeados para os valores do enum, no mesmo formato de `tiposCarismaOptions`.

- Alternativa considerada: `nativeEnum`. `z.enum` sobre o objeto do enum já é aceito no zod 4 e é o padrão usado em `carisma-form-schema.ts`.

### 4. `POST` no route handler da coleção e `PATCH` em `[id]`

- `src/app/api/ambrosio/configuracoes/etapas/route.ts`: mantém `GET` (sem token, como hoje) e adiciona `POST`, que lê o cookie `token`, envia `{ descricao, parteEtapa }` para `${AmbrosioBaseUrl}/etapas` com `Authorization: Bearer` e devolve o status/body reais.
- `src/app/api/ambrosio/configuracoes/etapas/[id]/route.ts`: `PATCH` análogo para `${AmbrosioBaseUrl}/etapas/${id}`, com `params` assíncrono (`Promise<{ id: string }>`), seguindo `carismas/[id]/route.ts`.
- O body é repassado como veio do formulário, sem reconstruir o objeto: o formulário já envia exatamente os campos aceitos pelo DTO.
- Alternativa considerada: um único handler `POST` com `id` opcional no body. Rejeitada por misturar coleção e recurso e divergir do padrão do repo.

### 5. Refetch por `refreshKey` após sucesso

`onSuccess` incrementa `refreshKey`; o `useEffect` existente que carrega a lista passa a depender de `refreshKey`. Mantém o padrão de `carismas/page.tsx` e evita `setState` síncrono em efeito/`useCallback` que dispararia a regra `react-hooks/set-state-in-effect`.

- Alternativa considerada: atualizar o array local com a etapa retornada pelo `PATCH`/`POST`. Rejeitada porque a resposta vem no envelope e o refetch já é barato e consistente com a página atual.

### 6. Normalização preservando `parteEtapa`

A normalização atual descarta campos além de `id`/`descricao`. Passa a mapear também `parteEtapa`, com fallback seguro quando o backend devolver valor ausente/inválido (ex.: manter a etapa e exibir apenas a descrição) e mantendo `sort((a, b) => a.id - b.id)`. A listagem exibe a parte via `Badge` com rótulo traduzido, mantendo o `Badge` do `id` já existente.

### 7. Feedback e erros

Sucesso e falha usam `toast` (`src/components/ui/use-toast`), como em `CarismaEditDialog`, com `variant: "destructive"` em erro e mensagem extraída de `message` (string ou array, formato do `ValidationPipe` do Nest). O Dialog permanece aberto em falha e desabilita os botões enquanto `formState.isSubmitting`.

## Risks / Trade-offs

- **`GET /etapas` é público, mas `POST`/`PATCH` exigem `ADMIN`** → o frontend não trata perfil/papel: as ações ficam disponíveis para qualquer usuário logado e o backend é a fonte de verdade, respondendo `403` (ou `401`) quando o usuário não tem permissão. A mensagem retornada é exibida no toast e a lista não muda.
- **`UpdateEtapaDto` exige `parteEtapa` mesmo em atualização parcial** → o formulário sempre envia `parteEtapa`, então o contrato é atendido; não usar PATCH só com `descricao`.
- **`descricao` com limite de 50 no backend** → o schema do formulário replica o limite para evitar 400 previsível.
- **Cache**: o `GET` já usa `cache: "no-store"` na página, então o refetch reflete a alteração imediatamente. Não há `revalidate` a ajustar (diferente do caso de carismas).
- **Etapas sem `parteEtapa` em bases antigas** → o `findMany` pode devolver valor nulo se o banco não tiver o campo preenchido; a normalização deve tolerar e a edição força a escolha de uma parte válida.
- **Ordem da lista** → o backend não ordena; manter o `sort` no cliente para não alterar o comportamento atual.
