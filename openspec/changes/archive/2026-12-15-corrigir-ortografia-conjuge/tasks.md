# Tasks

## 1. Dialog de casal (`dialog-casal.tsx`)

- [x] 1.1 Renomear prop `onConjugueVinculado` → `onConjugeVinculado` (declaração, destructuring e chamada `?.()`) e confirmar que a página que a consome ainda passa o mesmo callback após a tarefa 3.1
- [x] 1.2 Renomear variável local `conjugue` → `conjuge` (incluindo usos em `Vincular {conjuge}`, `DialogTitle`, `toUpperCase` e no `description` do toast) e `selectedConjugue`/`setSelectedConjugue` → `selectedConjuge`/`setSelectedConjuge`; verificar que referência a esses identificadores não sobra (`grep conjugue src/components/custom/dashboard/pessoa/dialog-casal`)
- [x] 1.3 Renomear funções `handleSelectConjugue` → `handleSelectConjuge` e `vincularConjugue` → `vincularConjuge`; renomear parâmetro e chave do corpo do POST `conjugueId` → `conjugeId` (backend `/casal` já aceita `/conjuge`); atualizar a URL do fetch para `${BASE_URL}/api/ambrosio/pessoa/conjuge`; verificar que o POST aponta para o novo endpoint
- [x] 1.4 Corrigir texto visível "verifique se o conjugue foi cadastrado corretamente." → "verifique se o cônjuge foi cadastrado corretamente." e confirmar a renderização no dialog

## 2. Combobox de casal (`dialog-casal-combobox.tsx`)

- [x] 2.1 Renomear interface `IConjugue` → `IConjuge` e estado `conjugues`/`setConjugues` → `conjuges`/`setConjuges`; confirmar que `npm run build` compila
- [x] 2.2 Renomear prop/parâmetros `conjugue` → `conjuge` (tipo `ComboboxCasalProps`, `onSelect`, assinatura da função, uso em `sexo` e na chamada de `conjuges.map`) e função `getConjugues` → `getConjuges`; atualizar a URL do fetch para `${BASE_URL}/api/ambrosio/pessoa/conjuge?sexo=`; verificar que o fetch aponta para o novo endpoint
- [x] 2.3 Corrigir textos visíveis: placeholder "Conjugue - ${conjuge}" → "Cônjuge - ${conjuge}", "Carregando ${conjuge} ..." e "Nenhum {conjuge} encontrado ..." (só a grafia do termo estático); confirmar a renderização do combobox

## 3. Página de detalhe da pessoa (`pessoas/[id]/page.tsx`)

- [x] 3.1 Atualizar uso da prop para `onConjugeVinculado={recarregarPessoa}` junto com a tarefa 1.1 e mudar `<CardTitle>Conjugue</CardTitle>` → `<CardTitle>Cônjuge</CardTitle>`; renomear `pessoa.conjugue` → `pessoa.conjuge` (campo de resposta da API): condicional, link e nome
- [x] 3.2 Confirmar que o alerta "Informe o cônjuge" (grafia já correta) permanece inalterado

## 4. Route handler de pessoa (`api/ambrosio/pessoa/[id]/route.ts`)

- [x] 4.1 Renomear `data.conjugue` → `data.conjuge` e `payload.conjugue` → `payload.conjuge` no GET (montagem do payload serializável) e `data.conjugue`/`pessoa.conjugue` → `data.conjuge`/`pessoa.conjuge` no PATCH (tipado como `Partial<Pessoa>` da lib); verificar com `npx tsc --noEmit` que o erro TS2551 de `conjugue` some

## 5. Route handler do vínculo (`api/ambrosio/pessoa/conjugue/route.ts` → `conjuge/route.ts`)

- [x] 5.1 Renomear o diretório/arquivo `conjugue/route.ts` → `conjuge/route.ts` (o path da rota passa a ser `/api/ambrosio/pessoa/conjuge`) e atualizar a URL repassada de `${url}/conjugue?sexo=` para `${url}/conjuge?sexo=`; verificar que `npm run build` gera a rota nova e que nenhum fetch no código aponta para `/conjugue`

## 6. Páginas que exibem o cônjuge da pessoa (`equipes/[id]`, `comunidades/[id]`)

- [x] 6.1 Em `src/app/dashboard/equipes/[id]/page.tsx` e `src/app/dashboard/comunidades/[id]/page.tsx`, renomear `pessoa.conjugue` (e `pessoa.conjugue.id`/`.nome`) → `pessoa.conjuge`; verificar com `npx tsc --noEmit` que não restam erros de tipo nos dois arquivos

## 7. Verificação final

- [x] 7.1 Rodar `grep -rn "conjugue" src/` e confirmar zero ocorrências restantes em código, textos ou URLs (única exceção se houver: comentários históricos fora do escopo)
- [x] 7.2 Rodar `npm run build` e `npx tsc --noEmit`; confirmar que compilam sem erros de tipo ou referência órfã
- [x] 7.3 Rodar `openspec validate corrigir-ortografia-conjuge` e confirmar que o delta de spec é válido

## Workflow follow-up

- Após revisão, aplicar a mudança e sincronizar `openspec/specs/pessoa-vinculos/spec.md` com o delta, depois arquivar a mudança.
- Arquivos em `openspec/changes/archive/` seguem como registro histórico e não são editados.
