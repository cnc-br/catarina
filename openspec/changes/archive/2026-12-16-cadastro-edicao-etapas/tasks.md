# Tasks

## 1. Endpoints de API

- [x] 1.1 Adicionar `POST` em `src/app/api/ambrosio/configuracoes/etapas/route.ts`: ler o cookie `token`, enviar `{ descricao, parteEtapa }` para `${AmbrosioBaseUrl}/etapas` com `Authorization: Bearer` e `Content-Type: application/json`, e devolver status/body reais do backend (incluindo `401`/`403`/`400`). Verificação: `curl -X POST /api/ambrosio/configuracoes/etapas` com body válido retorna o status esperado; sem token retorna `401` repassado do backend.
- [x] 1.2 Criar `src/app/api/ambrosio/configuracoes/etapas/[id]/route.ts` com `PATCH`, recebendo `params: Promise<{ id: string }>`, repassando o body para `${AmbrosioBaseUrl}/etapas/${id}` com `Authorization: Bearer` e devolvendo status/body reais. Verificação: `curl -X PATCH /api/ambrosio/configuracoes/etapas/1` com body válido retorna `200` e a etapa alterada; `id` inexistente retorna `404` sem mascarar o erro.

## 2. Formulário e Dialog

- [x] 2.1 Criar `src/components/custom/dashboard/etapas/etapa-form-schema.ts` com `etapaFormSchema` (`descricao`: `trim().min(1)`, `max(50)`; `parteEtapa`: `z.enum(ParteEtapaEnum)`) e as opções de parte com rótulos em português mapeados ao enum. Verificação: `safeParse` rejeita `descricao` vazia e com 51 caracteres e aceita os três valores de `ParteEtapaEnum`.
- [x] 2.2 Criar `EtapaDialog` em `src/components/custom/dashboard/etapas/` usando `src/components/ui/dialog.tsx`, `Form`, `Input`, `Select` e `react-hook-form` + `zodResolver`, com `etapa: Etapa | null` definindo cadastro (`null`) ou edição, e `form.reset` no `useEffect` ao abrir. Verificação: abrir com `etapa = null` mostra campos vazios; abrir com uma `Etapa` mostra `descricao` e `parteEtapa` preenchidos.
- [x] 2.3 Implementar o submit do `EtapaDialog`: `POST /api/ambrosio/configuracoes/etapas` quando `etapa === null` e `PATCH /api/ambrosio/configuracoes/etapas/{id}` caso contrário; `toast` de sucesso, `toast` destrutivo com a mensagem do backend em falha, Dialog aberto em falha e botões desabilitados durante `isSubmitting`. Verificação: salvar em dev fecha o Dialog e exibe o toast de sucesso; simular falha mantém o Dialog aberto com o erro visível.

## 3. Integração na página

- [x] 3.1 Tipar a página `src/app/dashboard/(configuracoes)/etapas/page.tsx` com `Etapa` da lib `neocatecumenal`, normalizar `id`, `descricao` e `parteEtapa`, manter a ordenação por `id` e adicionar `refreshKey`, `etapaEmEdicao` e `dialogAberto`. Verificação: `npm run lint` e `npx tsc --noEmit` passam sem erros.
- [x] 3.2 Adicionar o botão "Nova etapa" no cabeçalho do `Card` e a ação de edição (ícone `Pencil`) por linha, conectando ambos ao estado do Dialog. Verificação: "Nova etapa" abre o formulário vazio e o lápis de uma linha abre o formulário preenchido.
- [x] 3.3 Exibir a `parteEtapa` de cada etapa na listagem com rótulo traduzido (Pré-catecumenato, Catecumenato, Eleição), tolerando valor ausente/inválido sem quebrar a renderização. Verificação: etapas com as três partes aparecem com o rótulo correto e uma etapa sem `parteEtapa` ainda é listada.
- [x] 3.4 Conectar `onSuccess` do `EtapaDialog` ao `refreshKey` para refazer o `GET /api/ambrosio/configuracoes/etapas` e refletir a criação/edição sem recarregar a página. Verificação: cadastrar uma etapa e editar outra mostram os novos valores imediatamente na lista.

## 4. Verificação final

- [x] 4.1 Executar `npm run lint`, `npx tsc --noEmit` e `npm run build` e confirmar que passam. Verificação: os três comandos concluem sem erros.
- [x] 4.2 Validar a change com `openspec validate cadastro-edicao-etapas --strict`. Verificação: o comando retorna sucesso sem warnings.

## Workflow follow-up

- Arquivar a change após a implementação e a revisão.
