# Proposal

## Why

A palavra "conjugue" está escrita incorretamente em textos visíveis ao usuário, em identificadores de código do frontend e no contrato de API com o backend Ambrosio; a forma correta do substantivo é "cônjuge" (escrito com acento). A biblioteca compartilhada `neocatecumenal` já foi atualizada para a versão `^2.6.19`, que corrigiu o campo da interface para `conjuge` (`Pessoa.conjuge`, `ComunidadeCarisma.pessoas[].conjuge`) — e o backend Ambrosio renomeou em conjunto a rota `/conjugue` → `/conjuge` e a chave do corpo do POST `conjugueId` → `conjugeId`. O frontend Catarina precisa acompanhar o novo contrato: hoje o projeto **não compila** (9 erros TS) porque ainda referencia `conjugue`.

## What Changes

- Corrigir textos visíveis ao usuário de "conjugue"/"Conjugue" para "cônjuge"/"Cônjuge":
  - Card de vínculo da página `/dashboard/pessoas/[id]` (`<CardTitle>Conjugue</CardTitle>` → `Cônjuge`).
  - Descrição do dialog de casal ("verifique se o conjugue foi cadastrado" → "cônjuge").
  - Placeholder do combobox ("Conjugue - ..." → "Cônjuge - ...").
- Renomear identificadores de código do frontend de `conjugue`/`Conjugue` para `conjuge`/`Conjuge`:
  - Prop `onConjugueVinculado` → `onConjugeVinculado`.
  - Interface `IConjugue` → `IConjuge`; estado `conjugues`/`setConjugues` → `conjuges`/`setConjuges`; função `getConjugues` → `getConjuges`.
  - Variáveis locais `conjugue` → `conjuge`, `selectedConjugue` → `selectedConjuge`, `handleSelectConjugue` → `handleSelectConjuge`, `vincularConjugue` → `vincularConjuge`.
- Renomear o contrato de API para acompanhar o backend Ambrosio (já renomeado):
  - Rota route handler `src/app/api/ambrosio/pessoa/conjugue/route.ts` → `conjuge`, incluindo a URL repassada `${url}/conjugue` → `${url}/conjuge`.
  - Campo `conjugue` na resposta/objeto da API (`pessoa.conjugue`, `data.conjugue`, `payload.conjugue`) → `conjuge`.
  - Chave `conjugueId` no corpo do POST de vínculo de casal → `conjugeId` (backend `/casal` acompanhou).

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `pessoa-vinculos`: o título do card de vínculo de cônjuge muda de "Conjugue" para "Cônjuge" nos textos de requisito e cenários, refletindo também o novo contrato de API (`conjugue` → `conjuge`).

## Impact

- Código afetado (frontend):
  - `src/app/api/ambrosio/pessoa/[id]/route.ts`
  - `src/app/api/ambrosio/pessoa/conjugue/route.ts` (renomeado para `conjuge/route.ts`)
  - `src/app/dashboard/comunidades/[id]/page.tsx`
  - `src/app/dashboard/equipes/[id]/page.tsx`
  - `src/app/dashboard/pessoas/[id]/page.tsx`
  - `src/components/custom/dashboard/pessoa/dialog-casal/dialog-casal.tsx`
  - `src/components/custom/dashboard/pessoa/dialog-casal/dialog-casal-combobox.tsx`
- Dependência: `neocatecumenal` já está em `^2.6.19` instalada (package-lock atualizado); nenhum upgrade adicional necessário.
- Não afeta banco de dados nem o backend Ambrosio (já atualizado).
- Arquivos em `openspec/changes/archive/` não são editados (registro histórico).
