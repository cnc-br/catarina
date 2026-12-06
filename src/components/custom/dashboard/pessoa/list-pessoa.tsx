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
import { isPessoaVisitante, type PessoaListagem } from "@/lib/pessoa-listagem";
import { removerAcento } from "@/lib/utils";
import { CheckIcon, FolderSearch } from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";

type ListPessoaProps = {
  pessoas: PessoaListagem[];
};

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
                  {isPessoaVisitante(pessoa)
                    ? pessoa.descricao
                    : pessoa.conhecidoPor}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground uppercase font-light">
                {isPessoaVisitante(pessoa) ? (
                  <div className="flex flex-col gap-1">
                    <span>
                      {pessoa.tipo === "BISPO" ? "Bispo" : "Padre"} sem CPF
                    </span>
                    {(pessoa.paroquia || pessoa.diocese) && (
                      <span className="text-xs normal-case text-slate-600">
                        {pessoa.paroquia
                          ? `Paróquia: ${pessoa.paroquia.descricao}`
                          : `Diocese: ${pessoa.diocese?.descricao}`}
                      </span>
                    )}
                  </div>
                ) : (
                  pessoa.situacaoReligiosa.descricao
                )}
              </TableCell>
              <TableCell>
                <CheckIcon />
              </TableCell>
              <TableCell>
                {isPessoaVisitante(pessoa) ? (
                  <Badge variant="secondary">Sem CPF</Badge>
                ) : (
                  <Link href={`/dashboard/pessoas/${pessoa.id}`}>
                    <Button variant={"link"} size={"sm"}>
                      Ver detalhes
                    </Button>
                  </Link>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}