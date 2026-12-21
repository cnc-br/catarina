# Design

## Context

Ver `proposal.md — Why` e os requisitos em `specs/`. Estado atual relevante do Catarina:

- `ComunidadeForm` (`src/components/custom/dashboard/comunidade/form-comunidade.tsx`) é usado tanto na criação (`/dashboard/comunidades/novo/[paroquiaId]`, com `paroquiaId` como prop) quanto na edição (`/dashboard/comunidades/[id]`, recebendo `comunidade` e sem `paroquiaId`). O formulário usa `react-hook-form` + `zod` e hoje só envia `quantidadeMembros`, `observacao`, `paroquiaId` e `numeroDaComunidade`.
- Os proxies `POST` e `PATCH` de comunidade montam o corpo campo a campo (whitelist), portanto qualquer `equipeId` enviado pelo formulário é descartado antes de chegar ao Ambrosio.
- A lib `neocatecumenal` instalada é `2.6.24` e já declara `Comunidade.equipeQueLevaComunidade: Equipe` (não anulável), enquanto a API responde `null`. `Comunidade` também declara `etapaAtual` e `paroquia` como obrigatórios, e o hook `useComunidadeById` normaliza apenas datas de etapa.
- O dialog de etapa já consome `GET /api/ambrosio/equipe?paroquiaId=<id>&tipoEquipeId=1` com `EquipeComResponsavel` (`src/lib/equipe.ts`) e seleção por radio; o proxy de listagem já repassa esses filtros.
- O detalhe da comunidade já tem o componente `CatequistasDaEquipe`, usado na coluna de equipe **das etapas** (histórico), que busca `GET /api/ambrosio/equipe/:id` quando `pessoas` vem vazio.
- Não existe fluxo de exclusão de equipe no front (sem `DELETE` no proxy de equipe e sem botão). Decisão de produto: fora do escopo desta change.
- Testes de comportamento existentes são Cypress e2e com `cy.intercept` (`cypress/e2e/comunidade-etapa-equipe.cy.ts`); não há runner unitário configurado.

## Goals / Non-Goals

**Goals:**

- Tipar `equipeQueLevaComunidade` como anulável e `equipeId` como opcional/anulável sem alterar a lib.
- Fazer o proxy repassar `equipeId` preservando a diferença entre ausente e `null`.
- Adicionar ao formulário um select de equipe da paróquia com opção "Sem equipe", pré-preenchimento, envio condicional e erros específicos.
- Exibir a equipe atual no detalhe e na listagem, com estado vazio, separada dos carismas.
- Explicitar nos textos da etapa que a equipe é histórica.

**Non-Goals:**

- Criar endpoint, alterar o backend ou o contrato da API.
- Implementar exclusão de equipe (`DELETE`/409) — pendência registrada em `tasks.md`.
- Filtrar ou validar que membros da equipe não pertencem à comunidade.
- Fazer backfill ou migração de comunidades existentes.
- Reutilizar `CatequistasDaEquipe` (busca de pessoas da equipe) para a equipe atual: o contrato já traz `descricao`, e a lista de pessoas não é necessária para o requisito.

## Decisions

### 1. Tipo local `ComunidadeComEquipe` em `src/lib/comunidade.ts`

Criar:

```ts
export type ComunidadeComEquipe = Omit<Comunidade, "equipeQueLevaComunidade"> & {
  equipeQueLevaComunidade?: Equipe | null;
};

export type ComunidadePayload = {
  numeroDaComunidade: number;
  quantidadeMembros: number;
  observacao?: string;
  paroquiaId?: number;
  equipeId?: number | null;
};
```

- `Omit` + interseção evita `extends` sobre campo não anulável e documenta a divergência lib × API em um único ponto.
- Usar `ComunidadeComEquipe` no hook `useComunidadeById`, na listagem (`page.tsx` e `ListComunidade`) e em `ComunidadeForm`.
- **Alternativas descartadas:** atualizar a lib (já está na versão que declara o campo; o problema é a nulidade) e usar `Comunidade` cru com `!`/cast (esconde o caso real `null`).

### 2. Proxy: repassar `equipeId` apenas quando a chave existir

Em `src/app/api/ambrosio/comunidade/route.ts` (POST) e `.../[comunidadeId]/route.ts` (PATCH), montar o objeto como hoje e, antes do `fetch`, copiar o campo somente se estiver presente no corpo recebido:

```ts
if (Object.prototype.hasOwnProperty.call(payload, "equipeId")) {
  comunidade.equipeId = payload.equipeId;
}
```

- `hasOwnProperty` distingue omissão (preserva no backend) de `null` (limpa); usar `payload.equipeId !== undefined` seria equivalente para JSON, mas deixa a intenção explícita.
- Não repassar `paroquiaId` no PATCH (comportamento atual preservado); o vínculo de paróquia não muda na edição.
- **Alternativa descartada:** espalhar o payload inteiro (`...payload`) — passaria a enviar campos que o proxy hoje bloqueia (ex.: `paroquiaId`, `numeroDaComunidade` no POST) e ampliaria a superfície sem necessidade.

### 3. Formulário: select com sentinela `"none"` e envio por diferença

- O Radix `SelectItem` não aceita `value=""`, então o campo usa `equipeId: string` com `"none"` para "Sem equipe" e `String(id)` para equipes.
- Carregamento: `GET /api/ambrosio/equipe?paroquiaId=<paroquiaIdEfetivo>&tipoEquipeId=1`, onde `paroquiaIdEfetivo = paroquiaId ?? comunidade?.paroquia?.id`. Estados de loading, erro e lista vazia são exibidos no próprio campo; o formulário continua submetível sem equipe.
- Opções: lista filtrada + `comunidade.equipeQueLevaComunidade` quando o id atual não estiver na lista (evita perder a equipe ao salvar por causa do filtro da paróquia). Deduplicar por `id`.
- Valores iniciais: `String(comunidade?.equipeQueLevaComunidade?.id ?? "none")`. O envio compara com o valor inicial:
  - criação com `"none"` → omite `equipeId`;
  - edição com valor igual ao inicial → omite `equipeId`;
  - edição com `"none"` e inicial preenchido → `equipeId: null`;
  - seleção diferente do inicial → `equipeId: Number(valor)`.
- Comparar com o valor inicial (constante derivada da prop) em vez de `formState.dirtyFields`, porque o formulário reseta `defaultValues` apenas na montagem e a página mantém o componente montado após salvar.
- **Alternativas descartadas:** select nativo (foge do padrão Shadcn do projeto) e usar `equipeId` numérico com `0` para "Sem equipe" (colide com validação de inteiro positivo e confunde o payload).

### 4. Erros do salvamento

No `handleSubmit`, tratar explicitamente:

- `400` → toast com `data.message` (validação do campo);
- `403`/`401` → toast de falta de permissão/escopo (comportamento atual mantido);
- `404` → toast "Equipe não encontrada" com a mensagem da API quando houver, sem redirecionar;
- demais → mensagem genérica com status (substituir o `res.text` atual, que é uma função e sempre imprime `undefined`).

Normalizar `data.message` quando vier em array (class-validator) usando o primeiro item.

### 5. Exibição no detalhe e na listagem

- Detalhe (`src/app/dashboard/comunidades/[id]/page.tsx`): adicionar um bloco "Equipe que leva a comunidade" no card de dados da comunidade, exibindo `equipeQueLevaComunidade.descricao` ou "Sem equipe definida". Manter o card "Carismas da comunidade" como está, sem misturar os conceitos; o rótulo da tabela de etapas passa a indicar que a equipe ali é histórica.
- Listagem (`list-comunidade.tsx`): nova coluna "Equipe que leva a comunidade" com `descricao` ou "Sem equipe definida"; a página passa a tipar `ComunidadeComEquipe[]`.
- Não há fetch adicional: o objeto já vem completo em `GET /comunidade` e `GET /comunidade/:id`.

### 6. Etapas: apenas rótulos e ajuda

- No dialog, trocar o rótulo "Equipe de catequistas" por "Equipe que conduziu a etapa (histórico)" e adicionar texto de ajuda informando que esse vínculo não altera a equipe que leva a comunidade.
- Nenhuma mudança de payload, persistência ou sincronização.
- Ajustar `cypress/e2e/comunidade-etapa-equipe.cy.ts` para o novo rótulo (as asserções atuais de ausência de "Catequistas"/"Responsável" continuam válidas).

## Risks / Trade-offs

- **Filtro por paróquia esconde a equipe atual** → a opção atual é anexada à lista quando ausente, garantindo pré-seleção e preservação no salvamento.
- **Falha ao carregar equipes impede escolher uma equipe** → o formulário avisa no campo e continua permitindo salvar a comunidade sem equipe (comportamento atual preservado).
- **`comunidade.equipeQueLevaComunidade` nulo apesar do tipo da lib** → tipo local anulável e todos os acessos usam `?.`; coberto por cenários de listagem/detalhe.
- **Diferença entre omitir e enviar `null`** → decisão explícita no formulário (comparação com valor inicial) e no proxy (`hasOwnProperty`); testada em Cypress nos dois sentidos.
- **Select Radix em testes e2e** → interações via `combobox`/`option` (padrão Radix) e interceptação de `GET /api/ambrosio/equipe?*`; sem depender de dados reais.
- **Exclusão de equipe continua sem UI** → usuário que tenta excluir equipe vinculada não tem como fazê-lo pela interface hoje; registrado como pendência para change futura, sem impacto nos critérios desta change.

## Migration Plan

1. Sem migração de dados: campo já existe no backend; comunidades existentes chegam com `equipeQueLevaComunidade: null` e são exibidas como "Sem equipe definida".
2. Deploy aditivo do front (proxies + tipos + UI); nenhuma variável de ambiente ou dependência nova.
3. Rollback: reverter o deploy do front. O backend continua aceitando `equipeId` e respondendo `equipeQueLevaComunidade`, sem quebra para a versão anterior do front (que simplesmente ignora o campo).
