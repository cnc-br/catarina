# Design

## Context

Ver `proposal.md` para a motivação. O cadastro atual de pessoa (`/dashboard/pessoas/novo`) é uma página cliente que carrega situações religiosas e renderiza `PessoaForm`, cujo schema zod exige CPF com 11 dígitos. As rotas locais em `src/app/api/ambrosio/*` fazem proxy para o Ambrosio lendo o token do cookie `token`; existem proxies `GET /api/ambrosio/paroquia` e `GET /api/ambrosio/diocese` que retornam `{ data: [...] }`.

A lib `neocatecumenal` exporta `PessoaVisitante` (`id`, `nome`, `descricao`, `tipo: "PADRE" | "BISPO"`, `ativo`, `paroquia?`, `diocese?`). No Ambrosio, o controller é `@Controller('pessoa-visitante')` e o `CreatePessoaVisitanteDto` recebe `nome` (até 150), `descricao` (até 255), `tipo`, `dioceseId?` e `paroquiaId?`. O serviço externo impõe: `BISPO` exige `dioceseId` e proíbe `paroquiaId`; `PADRE` exige `paroquiaId` e proíbe `dioceseId`. A criação é restrita aos papéis com a capacidade `create:pessoaVisitante`.

O `GET {ambrosio}/pessoa` passou a retornar uma lista unificada: registros com `origem: "PESSOA"` seguem o shape de `Pessoa` (incluindo `situacaoReligiosa`), e registros com `origem: "PESSOA_VISITANTE"` seguem o shape de `PessoaVisitante` (sem `situacaoReligiosa`, com `tipo` e vínculo). A lib `neocatecumenal` ainda não declara `origem` em nenhuma das interfaces, então o Catarina precisa de um tipo local de união discriminada para a listagem.

## Goals / Non-Goals

**Goals:**
- Página e formulário próprios para pessoa sem CPF, com alerta de uso e vínculo condicional a paróquia ou diocese.
- Link de entrada abaixo do campo "CPF" do cadastro de pessoa existente.
- Rota de proxy `POST /api/ambrosio/pessoa-visitante` alinhada ao caminho externo, com validação local do vínculo e repasse de erros.

**Non-Goals:**
- Listagem dedicada, detalhe, edição ou exclusão de pessoas visitantes; menu dedicado. A listagem compartilhada de pessoas apenas exibe os visitantes sem quebrar.
- Alterar o schema, o fluxo ou a rota do cadastro de pessoa com CPF.
- Alterar a API Ambrosio ou a lib `neocatecumenal`.
- Autenticar/autorizar localmente: a permissão continua sendo aplicada pelo Ambrosio.

## Decisions

**1. Nova página cliente em `/dashboard/pessoas/visitante/novo`, no padrão de `/dashboard/pessoas/novo`.**
A página usa `"use client"` + `useEffect` para buscar em paralelo `GET /api/ambrosio/paroquia` e `GET /api/ambrosio/diocese`, exibindo `SkeletonLoading` enquanto carrega. Segue o padrão das páginas de pessoas/dioceses do repositório e evita criar um segundo padrão de carregamento. Alternativa considerada: Server Component buscando o Ambrosio diretamente — descartada por exigir URL absoluta e duplicar o tratamento de token/serialização já encapsulado nas rotas locais.

**2. Formulário `PessoaVisitanteForm` com react-hook-form + zod e vínculo condicional por `tipo`.**
O schema valida `nome` (2–150), `descricao` (2–255), `tipo` (`PADRE`/`BISPO`), `paroquiaId` e `dioceseId` como strings opcionais, com `superRefine` aplicando a mesma regra do Ambrosio: `PADRE` exige `paroquiaId` e proíbe `dioceseId`; `BISPO` exige `dioceseId` e proíbe `paroquiaId`. Ao trocar o `tipo`, o formulário limpa o vínculo anterior para não enviar um identificador incompatível. No submit, os IDs são convertidos para número e apenas o campo compatível entra no body. O formulário usa o `Alert` de `src/components/ui/alert.tsx` no topo, com ícone de aviso, explicando que o fluxo é só para pessoas sem CPF.

**3. Campo de vínculo em combobox (Popover + Command), não Select simples.**
Paróquias e dioceses podem ser numerosas; o combobox com busca é o padrão já usado em `form-paroquia.tsx` e `paroquias-usuario.tsx`. O rótulo da paróquia inclui diocese e cidade/UF para desambiguar; o da diocese inclui cidade/UF. Alternativa considerada: `Select` fixo — descartado por dificultar a busca com muitas opções.

**4. Rota `POST /api/ambrosio/pessoa-visitante` valida o vínculo antes de chamar o Ambrosio.**
A rota lê o token do cookie, valida `nome`/`descricao` não vazios, `tipo` no enum e a compatibilidade do vínculo; payload inválido responde `400` sem chamada externa. O body enviado contém apenas `nome`, `descricao`, `tipo` e o ID compatível (`paroquiaId` ou `dioceseId`). O caminho local espelha o externo real `pessoa-visitante` — o pedido citou `/pessoa-vistante`, mas o controller do Ambrosio confirma `pessoa-visitante`. Alternativa considerada: repassar qualquer body e deixar o Ambrosio validar — descartada por gerar chamadas desnecessárias e mensagens menos claras.

**5. Resposta de sucesso e erros espelham o Ambrosio.**
Em `201`, a rota devolve o corpo serializado do Ambrosio (objeto `PessoaVisitante`, sem envelope `data`) com status `201`. Em erro, devolve `{ message }` com o status externo. O formulário trata `400` exibindo a mensagem do servidor, `401`/`403` com mensagem de falta de permissão e os demais com mensagem genérica. Em sucesso, exibe toast e faz `router.push("/dashboard/pessoas")`; como não há listagem própria, essa é a âncora de retorno do fluxo.

**6. Link no formulário de pessoa existente sem alterar seu comportamento.**
Em `form-pessoa.tsx`, dentro do `FormItem` do campo `CPF`, após o `FormMessage`, é adicionado um `Link` do Next para `/dashboard/pessoas/visitante/novo` com texto indicando o cadastro de padre/bispo sem CPF. Nenhuma validação, default ou submit do formulário com CPF muda.

**7. Listagem de pessoas com união discriminada por `origem`.**
Como a lib ainda não declara `origem`, a listagem usa um tipo local `PessoaListagem = (Pessoa & { origem: "PESSOA" }) | (PessoaVisitante & { origem: "PESSOA_VISITANTE" })`. O componente ramifica por `origem`: para `PESSOA`, mantém situação religiosa e link de detalhes; para `PESSOA_VISITANTE`, mostra o tipo (padre/bispo), o vínculo (paróquia ou diocese) e um badge "Sem CPF", sem acessar `situacaoReligiosa` e sem link para a página de pessoa (que não representa o visitante e poderia colidir de id). A chave de cada linha passa a ser `${origem}-${id}` porque ids de tabelas diferentes podem coincidir. Alternativa considerada: filtrar visitantes da listagem — descartada porque o redirecionamento pós-cadastro vai para `/dashboard/pessoas` e o usuário precisa enxergar o registro criado.

- [Muitas paróquias/dioceses tornam o carregamento pesado] → Combobox com busca e página com skeleton; as duas listas já são servidas pelos proxies existentes.
- [Divergência entre a rota pedida (`/pessoa-vistante`) e a real (`/pessoa-visitante`)] → Rota local e externa usam `pessoa-visitante`, confirmado no controller do Ambrosio; a divergência fica registrada na proposta.
- [Ambrosio mudar o formato de resposta de criação] → O formulário não depende do corpo no sucesso: apenas verifica o status e redireciona; o corpo é repassado sem transformação.
- [Regras de vínculo duplicadas entre formulário, proxy e Ambrosio] → As três camadas aplicam a mesma regra; a validação local é uma cópia intencional para falhar cedo, e o Ambrosio permanece a fonte de verdade.
- [Listas vazias por falta de permissão ou erro de rede] → A página sinaliza falha de carregamento e o formulário impede a submissão até as opções estarem disponíveis.
- [Payload de visitante não possui campos de `Pessoa`] → A união discriminada por `origem` só acessa campos de pessoa no ramo `PESSOA`; o ramo visitante renderiza apenas os campos que a interface `PessoaVisitante` garante.
- [Ids de pessoa e visitante colidirem] → A chave da linha inclui a origem e o link de detalhe só é renderizado no ramo `PESSOA`.
- [Lib `neocatecumenal` passar a declarar `origem`] → O tipo local pode ser removido e substituído pelo tipo da lib quando ela for atualizada.

## Migration Plan

Sem migração de dados. A persistência é da API externa; a mudança é aditiva (nova página, novo formulário e nova rota), com o único ajuste em código existente sendo o link no formulário de pessoa. Deploy e rollback são atômicos com o restante da aplicação; reverter o commit remove o fluxo sem estado local a reconciliar.