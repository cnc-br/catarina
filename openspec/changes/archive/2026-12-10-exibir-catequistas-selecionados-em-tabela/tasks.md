# Tasks

## 1. Remoção da caixa de badges

- [x] 1.1 Remover o bloco "Catequistas Selecionados" atual (o `div` com badges e o `FormLabel`) do `EquipeForm` em `src/components/custom/dashboard/equipe/form-equipe.tsx`, mantendo intactas as funções `selectedCarismas`, `adicionarEquipe` e `removerPessoaEquipe`; verificar com `npm run lint` que o arquivo segue sem erros de lint após a remoção.

## 2. Tabela de catequistas selecionados abaixo do botão Salvar

- [x] 2.1 Adicionar, após o `Button type="submit"` (Salvar) e dentro do mesmo `<form>`, uma seção "Catequistas selecionados" com a `Table` já importada contendo as colunas Nome, Casal, Carisma, Tipo e Remover, renderizando uma linha por item de `selectedCarismas`; verificar abrindo `/dashboard/equipes/novo`, adicionando um catequista pela busca e confirmando que a linha aparece abaixo do botão Salvar.
- [x] 2.2 Mapear `catequista.pessoa.casal` para "Sim"/"Não" e `carisma.tipo` (`TipoCarismaEnum`) para rótulos legíveis ("Primitivo"/"Serviço"/"Vinculado") com fallback para o valor bruto, exibindo Nome (`pessoa.nome`) e Carisma (`carisma.descricao`); verificar na página que cada coluna apresenta o valor esperado para um catequista com `casal = true` e tipo `SERVICO`.
- [x] 2.3 Adicionar o botão "Remover" por linha (ícone `X`, `type="button"`) chamando `removerPessoaEquipe(catequista.id)`; verificar que clicar remove a linha e que o catequista volta a ficar habilitado na tabela "Catequistas Disponíveis".
- [x] 2.4 Renderizar estado vazio com `TableCell colSpan` cobrindo as colunas ("Nenhum catequista selecionado") quando `selectedCarismas` estiver vazio; verificar na página `/dashboard/equipes/novo` sem adicionar catequistas que a mensagem aparece na tabela.

## 3. Regressão do fluxo de cadastro

- [x] 3.1 Verificar que a busca/adição em "Catequistas Disponíveis" (filtro por nome, limite de 10 resultados, botão `+` desabilitado para já selecionados) continua funcionando após o `EquipeForm` salvar a página atual; verificar no navegador que adicionar e remover via tabela de selecionados reflete imediatamente na tabela de disponíveis.
- [x] 3.2 Confirmar que o submit continua enviando `pessoasComCarismaEquipeId` derivado de `selectedCarismas`; verificar com `npm run lint` e, se o build estiver disponível, com `npm run build` que não há erros de tipo, e revisando que o código de `handleFormSubmit` não foi alterado.

## Workflow follow-up

- Após revisão do usuário, executar o fluxo `openspec-apply-change` para implementar as tasks.
- Verificar o comportamento em `/dashboard/equipes/novo` e, se aplicável, na edição de equipe.
- Arquivar a mudança após a implementação (`openspec-archive-change`).
