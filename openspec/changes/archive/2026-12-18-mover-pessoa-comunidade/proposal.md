# Proposal

## Why

Hoje a página de detalhe da pessoa (`/dashboard/pessoas/[id]`) só permite associar uma pessoa a uma comunidade quando ela ainda não possui vínculo ("Informar comunidade") ou abrir a comunidade atual. Quando a pessoa precisa mudar de comunidade — por transferência real ou porque foi cadastrada na comunidade errada — não há caminho no frontend, forçando operação manual/fora do sistema. O backend já expõe `PATCH /comunidade/:idDestino/pessoa/:pessoaId`, então falta apenas a camada de frontend.

## What Changes

- Adicionar a ação "Mover para outra comunidade" no card **Comunidade** da página `/dashboard/pessoas/[id]`, exibida quando a pessoa já possui comunidade vinculada.
- Novo dialog de movimentação com:
  - busca/seleção da comunidade de destino (paróquia + número da comunidade, respeitando o escopo do usuário);
  - seletor de motivo: **Transferência** (`TRANSFERENCIA`, padrão) ou **Cadastro feito na comunidade errada** (`CORRECAO_CADASTRO`);
  - aviso de que o cônjuge vinculado será movido junto automaticamente (quando aplicável).
- Nova rota proxy Next `PATCH /api/ambrosio/comunidade/[comunidadeId]/pessoa/[pessoaId]` que repassa `motivo` e o token do cookie à API ambrosio.
- Após resposta 200, atualizar o card **Comunidade** da pessoa com a comunidade de destino retornada (sem recarregar a página).
- Tratar erros 400/401/403/404/406 com mensagens amigáveis, sem alterar a tela exibida.

Fora de escopo: qualquer alteração no backend/ambrosio, movimentação em lote, histórico de movimentações na UI e a ação na tela de detalhe da comunidade (esta mudança é apenas na página da pessoa, conforme decidido).

## Capabilities

### New Capabilities

- `comunidade/transferencia-pessoa`: movimentação de uma pessoa entre comunidades a partir da página da pessoa, com escolha de motivo, aviso sobre o cônjuge, chamada à rota proxy `PATCH` e atualização da tela com a comunidade de destino.

### Modified Capabilities

<!-- Nenhuma capacidade existente tem requisitos alterados: o comportamento novo é isolado em `comunidade/transferencia-pessoa`. -->

## Impact

- **Frontend (novo/alterado)**:
  - `src/app/dashboard/pessoas/[id]/page.tsx` — adiciona a ação de mover no card **Comunidade** quando há `pessoa.comunidade`.
  - `src/components/custom/dashboard/pessoa/comunidade/` — novo dialog de movimentação (reutilizando o padrão de busca do `pessoaComunidade.tsx`).
  - `src/app/api/ambrosio/comunidade/[comunidadeId]/pessoa/[pessoaId]/route.ts` — novo handler `PATCH`.
- **API externa**: consome `PATCH /comunidade/:idDestino/pessoa/:pessoaId` da API ambrosio (já existente); origem e movimentação do cônjuge são resolvidas pelo backend.
- **Dependências**: nenhuma nova; usa componentes de UI, `useToast` e o helper `normalizarMensagem` já existentes.
- **Contratos/tipos**: usa os tipos `Comunidade`/`Paroquia` do pacote `neocatecumenal` e os enums de motivo `TRANSFERENCIA`/`CORRECAO_CADASTRO` definidos nesta mudança.
