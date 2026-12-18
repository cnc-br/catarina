# Tasks

## 1. Rota proxy `PATCH` de movimentação

- [x] 1.1 Em `src/app/api/ambrosio/comunidade/[comunidadeId]/pessoa/[pessoaId]/route.ts`, adicionar `export async function PATCH` espelhando o `POST`: ler o cookie `token` (responder 401 sem token), ler o corpo com fallback (`await req.json().catch(() => ({}))`), montar `{ motivo }` assumindo `TRANSFERENCIA` quando ausente e encaminhar `PATCH ${url}/${comunidadeId}/pessoa/${pessoaId}` à API ambrosio repassando `status` e corpo; verificar (`npm run build`) que o arquivo compila sem erros de tipagem
- [x] 1.2 Com o dev server em `http://localhost:3000`, verificar por requisição que a rota proxy responde 401 sem sessão e que, com sessão válida e sem corpo, encaminha o motivo `TRANSFERENCIA` (conferir status e corpo retornados da API ambrosio)

## 2. Dialog de movimentação (`DialogMoverComunidade`)

- [x] 2.1 Em `src/components/custom/dashboard/pessoa/comunidade/`, criar o componente cliente `DialogMoverComunidade` com as props `pessoaId`, `comunidadeAtual`, `temConjuge` e `onComunidadeMovida(destino)`, além do enum/union local `MotivoMovimentacao = "TRANSFERENCIA" | "CORRECAO_CADASTRO"`; verificar (`npm run build`) que compila
- [x] 2.2 Implementar no dialog a busca de comunidade de destino reutilizando `GET /api/ambrosio/paroquia` (select) e `GET /api/ambrosio/comunidade?paroquiaId=&numeroDaComunidade=`, exibindo o resumo da comunidade encontrada e mantendo a confirmação desabilitada enquanto não houver destino válido; verificar manualmente que "nenhuma comunidade encontrada" mantém a confirmação desabilitada
- [x] 2.3 Adicionar o seletor de motivo com "Transferência" (`TRANSFERENCIA`, padrão) e "Cadastro feito na comunidade errada" (`CORRECAO_CADASTRO`); verificar que o valor inicial é `TRANSFERENCIA` e que a troca altera o valor levado à requisição
- [x] 2.4 Exibir o aviso "O cônjuge será movido junto" somente quando `temConjuge` for verdadeiro; verificar que o aviso não aparece quando não há cônjuge
- [x] 2.5 Implementar a confirmação: `PATCH /api/ambrosio/comunidade/${destino.id}/pessoa/${pessoaId}` com `Content-Type: application/json` e `{ motivo }`, sem `Authorization` (a sessão vai por cookie); em 200, exibir toast de sucesso, fechar o dialog e chamar `onComunidadeMovida` — verificar com `cy.intercept` do `PATCH` que o sucesso dispara toast, fechamento e callback
- [x] 2.6 Mapear os erros 400/401/403/404/406 para mensagens amigáveis (usando `normalizarMensagem` de `src/lib/api/ambrosio.ts`) sem alterar a comunidade exibida nem fechar o dialog; verificar com `cy.intercept` simulando 403 e 404 que o toast de erro aparece e o dialog permanece aberto
- [x] 2.7 Adicionar o spec `cypress/e2e/mover-pessoa-comunidade.cy.ts` interceptando os endpoints de paróquia, comunidade e movimentação, cobrindo: ação visível só com comunidade, busca de destino, motivo padrão e os fluxos de sucesso e erro; verificar com o dev server rodando (`npx cypress run --spec cypress/e2e/mover-pessoa-comunidade.cy.ts`) que o spec passa

## 3. Integração na página da pessoa

- [x] 3.1 Em `src/app/dashboard/pessoas/[id]/page.tsx`, renderizar a ação "Mover para outra comunidade" no card "Comunidade" somente quando `pessoa.comunidade` existir, passando `temConjuge={Boolean(pessoa.conjuge)}` e um `onComunidadeMovida` que recarregue os dados da pessoa (o corpo do `PATCH` não traz `paroquia.endereco`), atualizando o card com a comunidade de destino sem recarregamento manual da página; verificar (`npm run build`) que compila
- [x] 3.2 Verificar manualmente que, após mover com sucesso, o card "Comunidade" passa a exibir a comunidade de destino, e que o fluxo "Informar comunidade" continua intacto para uma pessoa sem comunidade (regressão)

## 4. Integração

- [x] 4.1 Rodar `npm run lint` e `npm run build` e confirmar que passam sem erros, validando o fluxo completo de movimentação (busca de destino, motivo, sucesso e erros)

## Workflow follow-up

- Arquivar a mudança após os critérios de revisão serem atendidos.
- Verificar o resultado arquivado.
