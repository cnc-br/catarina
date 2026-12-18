# Design

## Context

Ver `proposal.md` — Why. O que já existe e condiciona a abordagem:

- A página `/dashboard/pessoas/[id]` mantém `pessoa` em estado local (`useState`) e já possui `recarregarPessoa()`, além do callback `onComunidadeVinculada` usado pelo `PessoaComunidade`.
- O card "Comunidade" hoje renderiza os dados de `pessoa.comunidade` (número, paróquia, cidade, região) ou um alerta "Sem comunidade". No rodapé, `PessoaComunidade` renderiza o botão "Informar comunidade" quando não há vínculo, ou apenas um link "Detalhes da comunidade" quando já há.
- O fluxo de busca de comunidade já existe em `pessoaComunidade.tsx`: selecionar paróquia (`GET /api/ambrosio/paroquia`) + número e pesquisar (`GET /api/ambrosio/comunidade?paroquiaId=&numeroDaComunidade=`).
- A camada BFF vive em `src/app/api/ambrosio/**` e usa o cookie `token`; a rota `comunidade/[comunidadeId]/pessoa/[pessoaId]/route.ts` já implementa `POST` no mesmo recurso.
- O backend ambrosio já expõe `PATCH /comunidade/:idDestino/pessoa/:pessoaId`, move o cônjuge vinculado automaticamente e alterna a mensagem de erro entre string e array (por isso existe `normalizarMensagem` em `src/lib/api/ambrosio.ts`).

## Goals / Non-Goals

**Goals:**

- Entregar a ação de movimentação na página da pessoa, com seleção de destino e motivo, aviso de cônjuge e tratamento de erro, reaproveitando padrões já usados na tela.
- Manter o fluxo existente de "Informar comunidade" (`pessoaComunidade.tsx`) intacto.

**Non-Goals:**

- Não alterar o backend/ambrosio, não implementar histórico de movimentações na UI e não exibir a ação na tela de detalhe da comunidade.
- Não reimplementar a busca de comunidade: reutiliza-se o padrão paróquia + número.

## Decisions

### 1. Nova ação no card "Comunidade", renderizada ao lado de `PessoaComunidade`

Adiciona-se a ação "Mover para outra comunidade" no rodapé do card "Comunidade", exibida apenas quando `pessoa.comunidade` existe, mantendo o link "Detalhes da comunidade" do `PessoaComunidade`.

- **Alternativas:** (a) fazer a movimentação na tela de detalhe da comunidade — descartado por decisão do usuário; (b) incorporar a movimentação dentro do `PessoaComunidade` — descartado para não misturar dois fluxos (criar vs. mover) num componente coberto pela capability `comunidade/pessoa`, evitando regressão no cadastro.

### 2. Novo componente `DialogMoverComunidade` em `pessoa/comunidade/`

Componente cliente, no mesmo diretório de `pessoaComunidade.tsx`, recebendo `pessoaId`, `comunidadeAtual`, `temConjuge` e `onComunidadeMovida(destino)`.

- **Alternativas:** estender `PessoaComunidade` com um modo "mover" — descartado por acoplamento e por confundir a leitura do fluxo de cadastro.

### 3. Reutilizar busca paróquia + número (mesmo endpoint de listagem)

O dialog reusa `GET /api/ambrosio/paroquia` para o select e `GET /api/ambrosio/comunidade?paroquiaId=&numeroDaComunidade=` para localizar o destino, exatamente como `pessoaComunidade.tsx`. O escopo do usuário é garantido pela API de listagem (e, em última instância, pela API de movimentação via 403).

- **Alternativas:** listar todas as comunidades do escopo num único dropdown — descartado por consistência de UX e por evitar listas grandes; o padrão de busca já é familiar ao usuário.

### 4. Rota proxy: novo handler `PATCH` no recurso existente

Adiciona-se `export async function PATCH` em `src/app/api/ambrosio/comunidade/[comunidadeId]/pessoa/[pessoaId]/route.ts`, espelhando o `POST`: lê o cookie `token` (401 sem token), faz `req.json()` com fallback para corpo vazio, monta `{ motivo }` com default `TRANSFERENCIA` quando ausente e encaminha à API ambrosio, repassando `status` e corpo.

- **Alternativas:** criar uma rota nova em outro path — descartado por duplicar o recurso e divergir do padrão BFF.

### 5. Recarregar os dados da pessoa após a movimentação

Em resposta 200, a página executa `recarregarPessoa()` (`GET /api/ambrosio/pessoa/:id`) para atualizar `pessoa` — e, com isso, o card "Comunidade". O componente apenas sinaliza o sucesso via `onComunidadeMovida`.

- **Motivo (formato observado):** a resposta 200 do `PATCH` traz a comunidade de destino **sem** `paroquia.endereco`, enquanto o card lê `pessoa.comunidade.paroquia.endereco.cidade`. Atualizar o estado direto com o corpo do `PATCH` quebra a renderização ("Cannot read properties of undefined (reading 'cidade')"). O `GET /pessoa/:id` devolve a comunidade completa (paróquia, endereço, cidade, estado, setor), então é a fonte confiável.
- **Alternativas:** (a) atualizar direto com o corpo do `PATCH` — descartado pelo motivo acima; (b) mesclar o destino com o `endereco` anterior — descartado por poder exibir dado desatualizado e por complexidade.
- **Nota:** isso não é "recarregamento manual" (o usuário não atualiza a página); é um refresh programático, como já usado em `onComunidadeVinculada`.

### 6. Motivo como enum local e mensagens via `normalizarMensagem`

Define-se um enum/union local `MotivoMovimentacao = "TRANSFERENCIA" | "CORRECAO_CADASTRO"` (o pacote `neocatecumenal` não expõe esse enum). Os erros 400/401/403/404/406 são mapeados para mensagens amigáveis; a mensagem da API é normalizada com `normalizarMensagem` por poder vir como string ou array.

- **Alternativas:** usar as mensagens cruas da API — descartado por não serem amigáveis e por variação de formato.

## Risks / Trade-offs

- **[PATCH responde a comunidade de destino sem `paroquia.endereco`]** → não atualizar o estado a partir do corpo do `PATCH`; recarregar a pessoa (`GET /pessoa/:id`), que devolve a comunidade completa (ver Decisão 5).
- **[Falha na recarga após o 200]** → a movimentação já foi persistida no backend; se o `GET` falhar, o card mantém os dados anteriores e o toast de sucesso sinaliza o êxito da operação.
- **[Erro do ambrosio alterna entre string e array]** → usar `normalizarMensagem` antes de exibir.
- **[Usuário seleciona a própria comunidade de origem]** → a API decide o resultado; a UI não bloqueia, mas mostra claramente o destino selecionado antes de confirmar.
- **[Cônjuge movido silenciosamente pelo backend]** → mitigado pelo aviso no dialog (requisito de aviso do cônjuge) e por não fazer nenhuma chamada para o cônjuge no frontend.
- **[Escopo/permissão é responsabilidade do backend]** → a UI confia no 403/401 e usa a listagem já escopada na busca de destino; nenhuma validação de escopo é replicada no cliente.

## Migration Plan

Mudança aditiva, sem migração de dados. Rollback consiste em remover o botão/dialog e o handler `PATCH`.

## Open Questions

None.
