# Design

## Context

A página `/dashboard` (`src/app/dashboard/page.tsx`) é um server component que busca `GET {ambrosio}/dashboard`, extrai o payload com `extractSystemOverviewPayload`, normaliza com `normalizeSystemOverview` e renderiza `SystemOverviewSection`. O payload agora inclui `parteEtapa` (contagem de etapas de formação por parte — semântica confirmada com o usuário), mas o contrato `SystemOverviewPayload` e a normalização ainda o ignoram.

O módulo `system-overview.ts` já centraliza contrato, normalização e helpers de formatação (`normalizeCount`, `calculatePercent`), e tem o padrão `normalizeUserRoles` → `SystemOverviewDistributionItem[]` (label/value/percent) usado pelo card "Usuários por papel". Os rótulos em português das partes já existem em `src/components/custom/dashboard/etapas/etapa-form-schema.ts` (`partesEtapaOptions`, baseado em `ParteEtapaEnum` da lib `neocatecumenal`). Testes de normalização vivem em `system-overview.test.mjs` (node:test).

## Goals / Non-Goals

**Goals:**
- Consumir `parteEtapa` do payload já carregado e normalizá-lo em uma distribuição ordenada das três partes conhecidas, com rótulos em português, percentuais e tolerância a valores ausentes/inválidos.
- Exibir o card "Etapas por parte" na seção "Dados do sistema", no mesmo padrão visual do card "Usuários por papel".
- Cobrir a nova normalização com testes no arquivo de testes existente.

**Non-Goals:**
- Alterar a página de configurações de etapas (`(configuracoes)/etapas`) ou o dialog "Passar Comunidade de Etapa".
- Adicionar links de navegação a partir do card (somente exibição).
- Mudar API, persistência ou contrato do backend — `parteEtapa` já chega no payload de `/dashboard`.

## Decisions

- **Estender o pipeline de normalização existente, sem nova requisição.** `parteEtapa` chega junto com o resumo já buscado pela página; basta ampliar `SystemOverviewPayload` (`parteEtapa?: Record<ParteEtapaEnum, number>` — o backend sempre envia o objeto, com `0` nas partes sem dados, nunca `null`), `SystemOverview` (`etapasPorParte: SystemOverviewDistributionItem[]`) e `normalizeSystemOverview`, com um helper `normalizeEtapasPorParte` espelhando `normalizeUserRoles`.
  - Alternativa considerada: buscar `/configuracoes/etapas` separadamente e contar no cliente. Rejeitada: duplica requisição e divergiria da contagem agregada do backend.
- **Reutilizar as labels de `etapa-form-schema.ts`.** Importar `partesEtapaOptions` (array ordenado `{ value, label }`) para derivar a ordem canônica das três partes e seus rótulos, garantindo que o dashboard exiba os mesmos textos da página de configurações de etapas.
  - O import é relativo com extensão (`../etapas/etapa-form-schema.ts`) porque o harness de testes roda `node --test` direto sobre `system-overview.ts`, e o Node ESM não resolve o alias `@/` nem imports relativos sem extensão. Para o tsc aceitar a extensão, `allowImportingTsExtensions: true` foi adicionado ao `tsconfig.json` (válido pois `noEmit` e `moduleResolution: bundler` já estavam habilitados).
  - Alternativa considerada: reimplementar as labels em `system-overview.ts`. Rejeitada: duplicaria o vocabulário e arriscaria divergência de texto.
- **Sempre exibir as três partes conhecidas, mesmo com valor `0`.** Segue a convenção de "Usuários por papel" (`KNOWN_USER_ROLES` sempre presente) e do spec "Indicador zerado": linha com `0` e barra vazia em vez de ocultar. Percentual via `calculatePercent` (já protege divisão por zero) sobre o total das três partes.
- **Adicionar `parteEtapa` a `OVERVIEW_KEYS`.** Assim `extractSystemOverviewPayload` reconhece um payload cuja única chave de resumo seja `parteEtapa`, mantendo a consistência com as demais chaves.
- **Renderizar como `DistributionCard` no grid inferior.** Novo card "Etapas por parte" com `DistributionRows` (uma linha por parte, quantidade e barra proporcional), no mesmo grid `lg:grid-cols-2` que já abriga "Pessoas por situação" e "Usuários por papel". Cores de ponto seguem um array fixo de classes, no padrão de `ROLE_DOT_CLASSES`.
- **Testes no arquivo existente.** Ampliar `system-overview.test.mjs`: incluir `parteEtapa` no payload completo e cobrir parte ausente/zerada e total zero (sem divisão por zero).

## Risks / Trade-offs

- **Rótulos duplicados entre módulos** → Mitigação: import único de `partesEtapaOptions`; se a lista de partes crescer, um único ponto de edição continua valendo.
- **Deploy antigo do backend sem `parteEtapa` no payload** → Mitigação: normalização trata ausência como zeros e o card continua renderizado com as três partes em `0`, sem quebrar a seção.
- **Contagem do payload divergir da listagem de configurações** (ex.: etapas inativas) → Mitigação: aceito; a fonte canônica para o dashboard é o agregado do backend, por decisão de escopo.
