# Tasks

## 1. Normalização do `parteEtapa` no resumo

- [x] 1.1 Em `src/components/custom/dashboard/overview/system-overview.ts`, adicionar `parteEtapa?: Record<ParteEtapaEnum, number>` ao tipo `SystemOverviewPayload` (o backend sempre retorna o objeto, com `0` nas partes sem dados, nunca `null`), `etapasPorParte: SystemOverviewDistributionItem[]` ao tipo `SystemOverview`, incluir `parteEtapa` em `OVERVIEW_KEYS` e implementar o helper `normalizeEtapasPorParte` (no padrão de `normalizeUserRoles`, usando `partesEtapaOptions` de `etapa-form-schema.ts` para a ordem e os rótulos em português das três partes), e verificar (`npm run build`) que o arquivo compila sem erros de tipagem
- [x] 1.2 Ampliar `src/components/custom/dashboard/overview/system-overview.test.mjs` com `parteEtapa` no payload completo e casos de parte ausente/zerada e total zero (sem divisão por zero), e verificar que `node --test src/components/custom/dashboard/overview/system-overview.test.mjs` passa com os novos casos

## 2. Exibição do card "Etapas por parte"

- [x] 2.1 Em `src/components/custom/dashboard/overview/system-overview-section.tsx`, montar as linhas de distribuição a partir de `data.etapasPorParte` (com cores de ponto no padrão de `ROLE_DOT_CLASSES`) e renderizar o card "Etapas por parte" com `DistributionCard` + `DistributionRows` no grid inferior, junto de "Pessoas por situação" e "Usuários por papel", e verificar (`npm run build`) que o arquivo compila sem erros de tipagem
- [ ] 2.2 Verificar manualmente em `/dashboard` que o card exibe as três partes com quantidade e barra proporcional (ex.: payload com `parteEtapa = { PRE_CATECUMENATO: 2, CATECUMENATO: 3, ELEICAO: 1 }` mostra "2 Pré-catecumenato", "3 Catecumenato" e "1 Eleição") e que partes com `0` aparecem com barra vazia, sem ocultar a linha

## 3. Integração

- [ ] 3.1 Rodar `node --test src/components/custom/dashboard/overview/system-overview.test.mjs`, `npm run lint` e `npm run build` e confirmar que passam, validando a seção "Dados do sistema" em `/dashboard` com e sem o atributo `parteEtapa` no payload

## Workflow follow-up

- Archivear a mudança após os critérios de revisão serem atendidos.
- Verificar o resultado arquivado.
