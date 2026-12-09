import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PessoaListagem } from "@/lib/pessoa-listagem";
import { removerAcento } from "@/lib/utils";
import {
  FuncaoParoquialPresbiteroEnum,
  TituloEclesialBispoEnum,
} from "neocatecumenal";
import { CheckIcon, FolderSearch } from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";

type ListPessoaProps = {
  pessoas: PessoaListagem[];
};

const tituloEclesialLabel: Record<TituloEclesialBispoEnum, string> = {
  [TituloEclesialBispoEnum.CARDEAL]: "Cardeal",
  [TituloEclesialBispoEnum.BISPO]: "Bispo",
};

const funcaoParoquialLabel: Record<FuncaoParoquialPresbiteroEnum, string> = {
  [FuncaoParoquialPresbiteroEnum.PAROCO]: "Pároco",
  [FuncaoParoquialPresbiteroEnum.DIACONO]: "Diácono",
  [FuncaoParoquialPresbiteroEnum.VIGARIO]: "Vigário",
};

function getDetalheUrl(pessoa: PessoaListagem) {
  switch (pessoa.origem) {
    case "BISPO":
      return `/dashboard/bispos/${pessoa.id}`;
    case "PRESBITERO":
      return `/dashboard/presbiteros/${pessoa.id}`;
    default:
      return `/dashboard/pessoas/${pessoa.id}`;
  }
}

export default function ListPessoa({ pessoas }: ListPessoaProps) {
  const [search, setSearch] = useState("");

  const normalizedSearch = useMemo(
    () => removerAcento(search).toLowerCase().trim(),
    [search],
  );

  const pessoasFiltradas = useMemo(() => {
    if (!normalizedSearch) {
      return pessoas;
    }

    return pessoas.filter((p) => {
      const nome = removerAcento(p.nome).toLowerCase();
      return nome.includes(normalizedSearch);
    });
  }, [pessoas, normalizedSearch]);

  return (
    <div>
      <div className="flex items-center gap-2 max-w-lg mb-3">
        <Label className="flex items-center gap-2">
          <FolderSearch /> Pesquisa
        </Label>
        <Input
          placeholder="Digite o nome da pessoa ..."
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {search.length > 0 && (
        <div className="mb-2 text-sm text-muted-foreground">
          Resultados para: <strong>{search}</strong> ({pessoasFiltradas.length}{" "}
          {pessoasFiltradas.length === 1 ? "registro" : "registros"})
        </div>
      )}

      <Table>
        <TableCaption>
          Ultimos cadastros - Pessoas: {pessoas.length}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Situação / Vínculo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Detalhes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pessoasFiltradas.slice(0, 10).map((pessoa) => (
            <TableRow key={`${pessoa.origem}-${pessoa.id}`}>
              <TableCell>
                <div className="font-semibold">{pessoa.nome}</div>
                <div className="font-extralight italic">
                  {pessoa.origem === "PESSOA" && pessoa.conhecidoPor}
                  {pessoa.origem === "BISPO" &&
                    (pessoa.tituloEclesial
                      ? tituloEclesialLabel[pessoa.tituloEclesial]
                      : "Bispo")}
                  {pessoa.origem === "PRESBITERO" &&
                    (pessoa.nomeConhecido ||
                      (pessoa.funcaoParoquial
                        ? funcaoParoquialLabel[pessoa.funcaoParoquial]
                        : "Presbítero"))}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground uppercase font-light">
                {pessoa.origem === "PESSOA" ? (
                  pessoa.situacaoReligiosa?.descricao
                ) : pessoa.origem === "BISPO" ? (
                  <div className="flex flex-col gap-1">
                    <span>Bispo sem CPF</span>
                    {pessoa.diocese && (
                      <span className="text-xs normal-case text-slate-600">
                        Diocese: {pessoa.diocese.descricao}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <span>Presbítero sem CPF</span>
                    {pessoa.paroquia && (
                      <span className="text-xs normal-case text-slate-600">
                        Paróquia: {pessoa.paroquia.descricao}
                      </span>
                    )}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {pessoa.origem === "PESSOA" ? (
                  <CheckIcon />
                ) : (
                  <Badge variant="secondary">Sem CPF</Badge>
                )}
              </TableCell>
              <TableCell>
                <Link href={getDetalheUrl(pessoa)}>
                  <Button variant={"link"} size={"sm"}>
                    Ver detalhes
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
