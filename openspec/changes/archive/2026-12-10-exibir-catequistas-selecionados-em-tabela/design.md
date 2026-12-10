# Design

## Context

O formulário de equipe (`src/components/custom/dashboard/equipe/form-equipe.tsx`) é um Client Component usado tanto na criação (`/dashboard/equipes/novo`) quanto na edição. Ele mantém a seleção de catequistas em `selectedCarismas: CarismaEquipe[]`. Hoje essa seleção é renderizada como `Badge` dentro de uma caixa `div` cinza acima do botão Salvar. A busca e adição ocorrem na tabela "Catequistas Disponíveis", que alimenta `selectedCarismas` via `adicionarEquipe`. O vínculo `CarismaEquipe` expõe `pessoa.nome`, `pessoa.casal`, `carisma.descricao` e `carisma.tipo` (`TipoCarismaEnum`: `PRIMITIVO`, `SERVICO`, `VINCULADO`). Motivação: ver `proposal.md` - Why.

Decisão do usuário: **não** usar o MCP OpenDesign; usar a tabela nativa do shadcn e exibir os dados do catequista em colunas.

## Goals / Non-Goals

**Goals:**
- Substituir a caixa de badges por uma `Table` shadcn abaixo do botão Salvar, com colunas Nome, Casal, Carisma, Tipo e Remover.
- Manter `selectedCarismas` como fonte única da seleção, de modo que remoção na tabela continue reabilitando o catequista em "Catequistas Disponíveis".
- Sem novas dependências.

**Non-Goals:**
- Não alterar o payload de submissão (`pessoasComCarismaEquipeId`) nem a lógica de criação/edição via API.
- Não alterar a tabela "Catequistas Disponíveis" (busca/filtro/adição).
- Não introduzir paginação, ordenação, exportação ou seleção em lote na nova tabela.

## Decisions

**1. Posição: tabela abaixo do botão Salvar.**
A `Table` de selecionados é renderizada após o `Button type="submit"` dentro do mesmo `<form>`, com margem superior (`mt-6`) para separação visual. O estado vazio ("Nenhum catequista selecionado") é exibido como `TableCell` com `colSpan` cobrindo todas as colunas.
- Alternativa considerada: manter os badges e adicionar um resumo em tabela. Descartada por duplicar a representação da seleção e porque o usuário pediu substituição.

**2. Colunas e mapeamento de dados.**
- **Nome** → `catequista.pessoa.nome`.
- **Casal** → `catequista.pessoa.casal ? "Sim" : "Não"`.
- **Carisma** → `catequista.carisma.descricao`.
- **Tipo** → rótulo legível de `carisma.tipo`. Mapeamento em um `Record<TipoCarismaEnum, string>`: `PRIMITIVO → "Primitivo"`, `SERVICO → "Serviço"`, `VINCULADO → "Vinculado"`, com fallback para o próprio valor do enum se um tipo inesperado chegar.
- **Remover** → `Button` do tipo `button` com ícone `X`, chamando a função existente `removerPessoaEquipe(catequista.id)`.

Ajuste de case-sensitive do `localeCompare`/filtros não é afetado, pois não há mudança na busca.

**3. Reutilização dos componentes shadcn existentes.**
A `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `Button`, `Badge` e o ícone `X` já estão importados no arquivo; nenhuma dependência nova é necessária.

## Risks / Trade-offs

- Formulário com largura máxima de coluna única (`max-w-md`) → A tabela de 5 colunas pode estreitar em telas pequenas; os textos curtos de Carisma/Tipo mitigam, mas o nome pode quebrar linha. Mitigação: manter o layout responsivo da `Table` shadcn e, se necessário, ajustar classes de largura das células sem mudar o comportamento.
- Tipo de carisma inesperado (novo valor de enum sem rótulo) → Fallback exibe o valor bruto do enum em vez de quebrar a renderização.
- Edição (`PATCH`) usa o mesmo formulário e o estado inicial `selectedCarismas` permanece vazio no código atual, independente da mudança visual; a nova tabela se comporta igual aos badges atuais nesse fluxo.

## Migration Plan

Mudança puramente visual em um Client Component, sem contrato externo: deploy normal via commit; rollback é reverter o commit.
