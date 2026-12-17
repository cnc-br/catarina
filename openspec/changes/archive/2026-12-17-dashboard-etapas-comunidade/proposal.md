# Proposal

## Why

A rota `GET {ambrosio}/dashboard` passou a retornar o atributo `parteEtapa` — a contagem de etapas de formação cadastradas em cada parte do Catecumenato (`PRE_CATECUMENATO`, `CATECUMENATO`, `ELEICAO`). O frontend ainda ignora esse atributo na normalização do resumo, então o dashboard inicial não apresenta a distribuição das etapas por parte, mesmo tendo a página de configurações de etapas onde elas são cadastradas com essa informação.

## What Changes

- Estender o contrato `SystemOverviewPayload` em `system-overview.ts` para aceitar `parteEtapa?: Record<ParteEtapaEnum, number>` — o backend sempre retorna o objeto, com valor `0` nas partes sem dados, nunca `null`.
- Estender `normalizeSystemOverview` para produzir, a partir de `parteEtapa`, uma distribuição ordenada e normalizada das etapas de formação por parte — no padrão já usado para papéis de usuário (`SystemOverviewDistributionItem` com `label`, `value`, `percent`) — usando os rótulos em português "Pré-catecumenato", "Catecumenato" e "Eleição". Partes ausentes ou inválidas são tratadas como `0` e todas as três partes conhecidas são sempre exibidas.
- Estender o tipo `SystemOverview` com a distribuição `etapasPorParte`.
- Exibir no dashboard inicial, na seção "Dados do sistema", um novo card de distribuição "Etapas por parte" abaixo dos cards de indicadores, no mesmo padrão do card "Usuários por papel" (uma linha por parte com quantidade e barra proporcional ao total), para todos os usuários autenticados.
- Atualizar `system-overview.test.mjs` cobrindo a nova normalização (payload completo, partes ausentes, total zerado).

## Capabilities

### New Capabilities
- Nenhuma. A exibição no dashboard é uma evolução da visão agregada já coberta pela capability `dashboard`.

### Modified Capabilities
- `dashboard`: A seção "Dados do sistema" passa a exibir a distribuição das etapas de formação por parte do Catecumenato, consumida do atributo `parteEtapa` do payload de `GET {ambrosio}/dashboard`.

## Impact

- **Código afetado**:
  - `src/components/custom/dashboard/overview/system-overview.ts` (contrato `SystemOverviewPayload`/`SystemOverview` e normalização).
  - `src/components/custom/dashboard/overview/system-overview-section.tsx` (novo card "Etapas por parte").
  - `src/components/custom/dashboard/overview/system-overview.test.mjs` (testes da normalização).
- **Dependências usadas**: enum `ParteEtapaEnum` e helpers de rótulo já existentes em `src/components/custom/dashboard/etapas/etapa-form-schema.ts` (`partesEtapaOptions`/`rotuloParteEtapa`), lib `neocatecumenal`.
- **Comportamento**: somente exibição/normalização no frontend; nenhuma mudança de API, persistência ou contrato de dados do Ambrosio, pois `parteEtapa` já vem no payload de `/dashboard`.
