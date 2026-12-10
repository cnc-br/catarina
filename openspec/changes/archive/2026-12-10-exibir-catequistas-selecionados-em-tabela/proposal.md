# Proposal

## Why

Na página `/dashboard/equipes/novo`, cada catequista selecionado para a nova equipe aparece apenas como um `Badge` com o nome dentro de uma caixa cinza ("Catequistas Selecionados"). Essa representação esconde os detalhes relevantes da pessoa (se é casal, o carisma e o tipo), obrigando o usuário a memorizar quem já adicionou e dificultando revisar a formação da equipe antes de salvar.

## What Changes

- Substituir a caixa de `Badge`s "Catequistas Selecionados" por uma tabela (componente shadcn `Table`) posicionada **abaixo do botão Salvar**.
- A tabela exibe uma linha por catequista selecionado com as colunas: **Nome**, **Casal**, **Carisma**, **Tipo** e **Remover**.
  - **Nome**: `pessoa.nome` do vínculo de carisma.
  - **Casal**: `Sim` quando `pessoa.casal` for verdadeiro, `Não` caso contrário.
  - **Carisma**: `carisma.descricao`.
  - **Tipo**: rótulo legível de `carisma.tipo` (`PRIMITIVO`, `SERVICO`, `VINCULADO`).
  - **Remover**: botão por linha que remove o catequista da seleção, mantendo o mesmo comportamento da remoção atual.
- Manter a funcionalidade existente de busca e adição de catequistas ("Catequistas Disponíveis") inalterada.
- Manter o estado `selectedCarismas` e o envio de `pessoasComCarismaEquipeId` no submit inalterados.
- Exibir estado vazio na tabela quando nenhum catequista foi selecionado.
- Quando um catequista é removido da tabela, o botão de adição na tabela "Catequistas Disponíveis" volta a ficar habilitado para ele (comportamento já derivado de `selectedCarismas`).

Sem **BREAKING** changes.

## Capabilities

### New Capabilities

- `equipes`: cadastro e gestão de equipes no dashboard, incluindo a seleção de catequistas com carisma de equipe durante a criação/edição e a exibição consolidada dos catequistas escolhidos.

### Modified Capabilities

Nenhuma. A mudança é aditiva e altera apenas a apresentação do formulário de equipes; não altera requisitos de `dashboard`, `comunidade/carismas` ou das demais capabilities existentes.

## Impact

- **UI**: `src/components/custom/dashboard/equipe/form-equipe.tsx` — remove o bloco de badges e adiciona a tabela de catequistas selecionados abaixo do botão Salvar; reutiliza a `Table` shadcn e `Badge`/`Button`/`X` já usados.
- **Dados**: nenhuma mudança de payload — `pessoasComCarismaEquipeId` continua derivado de `selectedCarismas`; dados exibidos vêm de `CarismaEquipe` (`pessoa.nome`, `pessoa.casal`, `carisma.descricao`, `carisma.tipo`).
- **Dependências**: nenhuma nova; usa componentes shadcn já instalados.
- **Sem quebras**: busca/adição de catequistas, remoção e submit permanecem funcionais; edição (`PATCH`) usa o mesmo formulário e herda a nova apresentação.
- **Fora de escopo**: alterações no Ambrosio, paginação, ordenação e exportação da tabela de selecionados.
