# Proposal

## Why

O cadastro de pessoa em `/dashboard/pessoas/novo` exige CPF, mas padres e bispos visitantes frequentemente não possuem CPF e não pertencem a uma comunidade. A API Ambrosio já mantém um recurso próprio para esse público (`pessoa-visitante`, com tipos `PADRE` e `BISPO` e vínculo a paróquia ou diocese), porém o Catarina ainda não o consome.

## What Changes

- Criar a página `/dashboard/pessoas/visitante/novo` com um formulário específico para cadastro de pessoa sem CPF, baseado na interface `PessoaVisitante` da lib `neocatecumenal`.
- Adicionar um alerta no topo do novo formulário avisando que ele deve ser usado apenas para pessoas sem CPF (padres e bispos), para evitar cadastros indevidos nesse fluxo.
- Adicionar, abaixo do campo "CPF" do formulário `/dashboard/pessoas/novo`, um link que leva ao novo cadastro sem CPF.
- Expor a rota local `POST /api/ambrosio/pessoa-visitante` como proxy para `POST {ambrosio}/pessoa-visitante`, repassando o token da sessão.
- Tratar o vínculo de localização de forma condicional ao tipo: `PADRE` exige paróquia e não aceita diocese; `BISPO` exige diocese e não aceita paróquia — as mesmas regras aplicadas pela API Ambrosio.
- Após o cadastro bem-sucedido, exibir toast de sucesso e redirecionar para `/dashboard/pessoas`.
- Ajustar a listagem de pessoas para o payload unificado da API, que agora inclui `origem` (`PESSOA` ou `PESSOA_VISITANTE`), exibindo pessoas visitantes sem acessar `situacaoReligiosa` e sem link para uma página de detalhe de pessoa que não corresponde ao registro visitante.

## Capabilities

### New Capabilities
- `pessoa-visitante`: cadastro de pessoas sem CPF (padres e bispos) por formulário próprio, com vínculo condicional a paróquia ou diocese, rota de proxy para a API Ambrosio e ponto de entrada a partir do cadastro de pessoa com CPF.

### Modified Capabilities

Nenhuma. O cadastro de pessoa com CPF não possui spec própria neste repositório; o novo requisito de link e alerta é coberto pela capability `pessoa-visitante`.

## Impact

- `src/app/dashboard/pessoas/visitante/novo/page.tsx`: nova página de cadastro sem CPF.
- `src/components/custom/dashboard/pessoa/form-pessoa-visitante.tsx`: novo formulário com alerta, tipo, nome, descrição e vínculo condicional.
- `src/components/custom/dashboard/pessoa/form-pessoa.tsx`: link abaixo do campo "CPF" apontando para `/dashboard/pessoas/visitante/novo`.
- `src/app/api/ambrosio/pessoa-visitante/route.ts`: nova rota `POST` de proxy, autenticada pelo cookie `token`.
- `src/app/dashboard/pessoas/page.tsx` e `src/components/custom/dashboard/pessoa/list-pessoa.tsx`: listagem passa a consumir o payload unificado (`origem`) e a renderizar pessoas visitantes sem erro.
- Tipo local de listagem para a união `Pessoa | PessoaVisitante` com `origem`, até que a lib `neocatecumenal` exponha o campo.
- Consumo dos proxies já existentes `GET /api/ambrosio/paroquia` e `GET /api/ambrosio/diocese` para popular o campo de vínculo.
- API externa Ambrosio: `POST /pessoa-visitante` com `nome`, `descricao`, `tipo`, `paroquiaId` ou `dioceseId`. A rota informada como `/pessoa-vistante` no pedido não existe; a rota real, confirmada no repositório Ambrosio, é `/pessoa-visitante`.
- Permissão: a criação de pessoa visitante é restrita aos papéis com essa capacidade (ex.: `ADMIN` e `SECRETARIA_CNC`); usuários sem permissão recebem `403`, tratado no formulário.