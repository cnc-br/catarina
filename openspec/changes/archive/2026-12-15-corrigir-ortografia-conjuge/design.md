# Design

## Context

See proposal.md - Why. A lib `neocatecumenal` já instalada na v2.6.19 corrigiu a interface (`Pessoa.conjuge`, `ComunidadeCarisma.pessoas[].conjuge`), e o backend Ambrosio renomeou em conjunto a rota `/conjugue` → `/conjuge` e a chave `conjugueId` → `conjugeId` no POST de vínculo de casal. O frontend Catarina ainda usa `conjugue` em 7 arquivos e atualmente **não compila** (9 erros TS reportados por `tsc --noEmit`).

## Goals / Non-Goals

**Goals:**
- Corrigir a grafia nos textos visíveis para "Cônjuge"/"cônjuge".
- Renomear identificadores de código e o contrato de API (`conjugue` → `conjuge`, sem acento, seguindo a convenção de identificadores do código: `pessoaId`, `nome`, `externalId`).
- Restaurar `npm run build` e o typecheck verdes após a renomeação.

**Non-Goals:**
- Não alterar a interface da lib `neocatecumenal` (responsabilidade de outro repositório; já atualizada).
- Não alterar o backend Ambrosio (já atualizado para `/conjuge`).
- Não alterar arquivos em `openspec/changes/archive/` (registro histórico).
- Não corrigir outros problemas de grafia fora do termo "conjugue"/"cônjuge" (ex.: "Vicular" em `dialog-casal.tsx` fica de fora deste escopo).

## Decisions

- **Identificadores com `conjuge` (sem acento), textos visíveis com `Cônjuge`/`cônjuge` (com acento).** Identificadores JS/TS neste projeto não carregam acento (ex.: `pessoaId`, `estadoCivil`); acentuar um identificador quebraria a convenção. Alternativa considerada: usar `cônjuge` como identificador — descartada.
- **Acompanhar o contrato do ecossistema em todo o frontend.** Como a lib e o backend já migraram, o js-frente deve usar `conjuge` em: rota `conjuge/route.ts` (renomear arquivo e URL repassada), campo `conjuge` no route handler `[id]/route.ts`, páginas `equipes/[id]` e `comunidades/[id]`, além dos componentes de dialog. Alternativa considerada: manter compatibilidade com ambos — descartada porque o backend não aceita mais `conjugue`.
- **Renomear o diretório/arquivo do route handler** `conjugue/route.ts` → `conjuge/route.ts` para manter o restante da convenção de rotas espelhando o recurso; o Next.js usa o nome do diretório como path da rota, logo `/api/ambrosio/pessoa/conjuge`.
- **Chave do POST `conjugueId` → `conjugeId`**, incluindo o corpo e a variável local, pois o backend `/casal` acompanhou a mudança.

## Risks / Trade-offs

- **Renomear prop `onConjugueVinculado` exige atualização em dois arquivos** (definição em `dialog-casal.tsx` e uso em `pessoas/[id]/page.tsx`) → Mitigação: renomear em conjunto e confirmar com `npm run build` que não sobrou referência órfã.
- **Renomear caminho do route handler pode quebrar chamadas externas ao endpoint** → Mitigação: lado do frontend usa `BASE_URL + /api/ambrosio/pessoa/conjuge` nos componentes; o backend já aceita `/conjuge`; atribuir a tarefa de verificar que nenhuma URL antiga `/conjugue` permanece no código (`grep` final).
- **Texto "Conjugue" pode sobreviver em specs/arquivos antigos** → Mitigação: deixar `openspec/changes/archive/` intacto (histórico) e sincronizar apenas a spec principal `openspec/specs/pessoa-vinculos/spec.md` no archive desta mudança.
- **Erro de tipo por campo renomeado na lib** (`pessoa.conjugue` em páginas não cobertas pela primeira leva) → Mitigação: após a renomeação, rodar `tsc --noEmit` completo e garantir zero erros `conjugue`.
