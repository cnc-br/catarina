# Design

## Context

Ver `proposal.md` — Why. O dialog `PassarComunidadeDeEtapa` (`src/components/custom/dashboard/comunidade/dialog-passar-etapa.tsx`) é um Client Component usado tanto para criar uma etapa (`POST /api/ambrosio/comunidade/{comunidadeId}/etapa`) quanto para editar uma existente (`PATCH .../etapa/{etapaComunidadeId}`). Ele recebe `comunidadeId`, `etapaAtual`, `etapa` e `onSuccess`, mas não recebe a paróquia da comunidade. O contrato `ComunidadeEtapa` da lib `neocatecumenal` já declara `equipe?: Equipe`, e `Equipe` expõe `descricao`, `pessoas`, `tipoEquipe` e `paroquias`.

O proxy `GET /api/ambrosio/equipe` (`src/app/api/ambrosio/equipe/route.ts`) hoje chama `${AmbrosioBaseUrl}/equipe` sem repassar query params. Os proxies de etapa montam o corpo com `etapaId`, `observacao`, `localConvivencia` e `dataInicio`, sem `equipeId`.

## Goals / Non-Goals

**Goals:**

- Carregar as equipes da paróquia da comunidade no dialog, com filtro fixo `tipoEquipeId=1`.
- Permitir seleção única e opcional de equipe, enviando `equipeId` no `POST`/`PATCH` da etapa.
- Pré-selecionar a equipe existente na edição.
- Exibir a equipe e seus catequistas na tabela de etapas.
- Repassar os filtros no proxy de equipes sem quebrar a listagem atual.

**Non-Goals:**

- Alterar o backend ou o contrato de `ComunidadeEtapa`.
- Suportar mais de uma equipe por etapa.
- Remover o vínculo de equipe de uma etapa já salva (o campo é opcional e só é enviado quando há seleção).
- Alterar a seleção de etapas, local, data ou observação do dialog.

## Decisions

**1. Enviar `equipeId` no salvamento da etapa, tanto no `POST` quanto no `PATCH`.**
O vínculo é por etapa (`ComunidadeEtapa.equipe`), então o campo pertence ao payload da etapa, não ao `PATCH` da comunidade. O dialog usa `POST` para nova etapa e `PATCH` para edição; cobrir os dois garante que uma etapa recém-criada também registre a equipe. Alternativa considerada: enviar apenas no `PATCH` — descartada porque deixaria toda etapa nova sem equipe.

**2. Estender o proxy existente `GET /api/ambrosio/equipe` em vez de criar `/api/ambrosio/equipes`.**
O proxy atual já aponta para `${AmbrosioBaseUrl}/equipe` e é consumido pela página de equipes. O `GET` passa a ler `paroquiaId` e `tipoEquipeId` de `new URL(req.url).searchParams` e a anexá-los à URL do Ambrosio quando presentes. O dialog chama `/api/ambrosio/equipe?paroquiaId=<id>&tipoEquipeId=1`. Alternativa considerada: criar uma rota plural — descartada por duplicar o proxy e divergir do upstream existente.

**3. Listagem em tabela com seleção única por radio.**
O dialog renderiza uma `Table` shadcn com uma linha por equipe, apenas com as colunas Selecionar e Equipe (descrição), e um radio por linha. A seleção é única e opcional (um radio marcado por vez). Alternativa considerada: `Select` dropdown — descartada porque o requisito pede uma listagem.

**4. `equipeId` como campo opcional do formulário.**
O `formSchema` ganha `equipeId: z.number().optional()`, inicializado com `etapa?.equipe?.id` em `getDefaultValues` e reaplicado no `handleOpenChange` ao abrir. O radio usa `form.setValue("equipeId", equipe.id)`. Como `JSON.stringify` omite `undefined`, etapas sem equipe continuam enviando o mesmo payload de hoje. Alternativa considerada: estado separado — descartada porque o formulário já centraliza reset e submit.

**5. Carregar equipes ao abrir o dialog.**
Um `useEffect` dependente de `open` e `paroquiaId` busca as equipes com `cache: "no-store"`, normaliza `payload.data ?? payload` e trata loading, erro e lista vazia. A falha exibe um aviso no dialog, mas não bloqueia o salvamento da etapa sem equipe. Alternativa considerada: buscar no mount — descartada por gerar requisições desnecessárias para cada linha da tabela de etapas.

**6. Exibir a equipe na coluna "Catequistas" da tabela de etapas.**
A página passa `paroquiaId={comunidade.paroquia.id}` ao dialog e, na coluna "Catequistas", renderiza a descrição da equipe e os nomes dos catequistas. Como `GET /comunidade/:id` pode retornar `equipe.pessoas` vazio, o componente `CatequistasDaEquipe` usa os nomes já presentes quando existirem e, caso contrário, busca `GET /api/ambrosio/equipe/:id` para obter a lista completa; sem nomes disponíveis, exibe apenas a descrição, sem o texto "Sem catequistas". Sem equipe, mantém "Não informado". Alternativa considerada: exibir apenas o id — descartada por não informar os catequistas, que é o objetivo da mudança.

**7. Repassar `equipeId` nos proxies de etapa.**
Os objetos `etapa` montados em `POST` e `PATCH` passam a incluir `equipeId: payload.equipeId`. Quando o campo não vier, o `JSON.stringify` o omite, preservando o contrato atual.

## Risks / Trade-offs

- [Backend rejeitar `equipeId` no payload da etapa] → O dialog exibe a mensagem retornada e mantém os dados; validar o contrato com o backend antes do deploy.
- [Backend ignorar os filtros de `GET /equipe`] → A listagem pode trazer equipes de outras paróquias/tipos; validar com uma paróquia que tenha mais de uma equipe e, se necessário, aplicar filtro defensivo no cliente por `equipe.paroquias` e `equipe.tipoEquipe.id`.
- [`tipoEquipeId=1` fixo] → Centralizar o valor em uma constante no dialog para facilitar a troca futura por um seletor de tipo.
- [Equipe removida ou sem catequistas] → A tabela de etapas exibe a descrição e uma lista vazia de nomes; o dialog continua permitindo salvar sem equipe.
- [Requisição de equipes em cada abertura do dialog] → Aceito; o volume é baixo e o `no-store` evita listas desatualizadas.
- [Regressão na listagem de equipes existente] → O proxy mantém a chamada sem filtros quando os query params estão ausentes; validar `/dashboard/equipes` após a mudança.

## Migration Plan

1. Estender o `GET` do proxy de equipes para repassar os filtros.
2. Adicionar `equipeId` aos proxies de `POST`/`PATCH` da etapa.
3. Atualizar o dialog: prop `paroquiaId`, fetch das equipes, tabela de seleção, campo opcional e pré-seleção.
4. Atualizar a página da comunidade para passar `paroquiaId` e exibir a equipe/catequistas.
5. Adicionar cobertura Cypress e validar com lint, build e o fluxo no navegador.
6. Rollback: reverter o commit; como o campo é opcional, etapas sem equipe continuam funcionando e o backend ignora o vínculo ausente.
