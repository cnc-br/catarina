"use client";

import EquipeForm from "@/components/custom/dashboard/equipe/form-equipe";
import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCidadeLabel } from "@/lib/clero";
import { EquipeComResponsavel } from "@/lib/equipe";
import { BASE_URL } from "@/lib/utils";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useEquipeConfigurations } from "@/hooks/useEquipeConfigurations";

export default function EditarEquipePage() {
  const { toast } = useToast();
  const params = useParams();
  const router = useRouter();
  const equipeId = params.id;

  const [equipe, setEquipe] = useState<EquipeComResponsavel>();
  const [editar, setEditar] = useState<boolean>(false);
  const [redirectNotFound, setRedirectNotFound] = useState<boolean>(false);
  const { tiposDeEquipe, carismaEquipe, paroquias, isLoading, error } =
    useEquipeConfigurations();

  useEffect(() => {
    const fetchData = async () => {
      async function getEquipe() {
        const res = await fetch(`${BASE_URL}/api/ambrosio/equipe/${equipeId}`);

        if (res.status === 404) {
          // TODO: esta dando erro no console log quando usa esse toast
          toast({
            title: `Equipe não encontrada`,
            variant: "destructive",
            description: `Equipe não encontrada. Tente novamente`,
          });
          setRedirectNotFound(true);
        }

        if (res.status === 401) {
          // TODO: esta dando erro no console log quando usa esse toast
          toast({
            title: `Sem permissão`,
            variant: "destructive",
            description: `Você não tem permissão para ver essa equipe`,
          });
          setRedirectNotFound(true);
        }

        return res.json();
      }

      try {
        const [resEquipe] = await Promise.all([getEquipe()]);
        setEquipe(resEquipe);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toast({
          title: `Erro ao buscar diocese`,
          variant: "destructive",
          description: `Erro: ${error}`,
        });
      }
    };

    fetchData();
  }, [equipeId, toast]);

  if (redirectNotFound) {
    router.push("/dashboard/equipes");
  }

  if (!equipe || isLoading) {
    return <SkeletonLoading mensagem="Carregando equipe ..." />;
  }

  const nomeResponsavel =
    equipe.pessoas?.find((pessoa) => pessoa.id === equipe.responsavelId)?.nome ??
    "Não informado";

  return (
    <div>
      <PageSubtitle
        title={`Equipe: ${equipe.descricao}`}
        subTitle={`${equipe.tipoEquipe.descricao}`}
        buttons={[
          {
            buttonText: "Voltar",
            buttonUrl: "/dashboard/equipes",
            buttonShow: true,
            buttonVariant: "outline",
          },
        ]}
      />

      {!editar && (
        <div>
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Equipe {equipe.descricao}</CardTitle>
                <CardDescription>
                  Tipo: {equipe.tipoEquipe.descricao} • Responsável:{" "}
                  {nomeResponsavel} • Nº na comunidade:{" "}
                  {equipe.numeroEquipeNaComunidade ?? "Não informado"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Catequista / Casal</TableHead>
                      <TableHead>Situação religiosa</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {equipe.pessoas.map((pessoa) => (
                      <TableRow key={pessoa.id}>
                        <TableCell>
                          <Button
                            variant="link"
                            onClick={() =>
                              router.push(`/dashboard/pessoas/${pessoa.id}`)
                            }
                          >
                            {pessoa.nome}{" "}
                            {pessoa.conhecidoPor
                              ? `(${pessoa.conhecidoPor})`
                              : ""}{" "}
                            {pessoa.conjuge
                              ? ` e ${pessoa.conjuge.nome}`
                              : ""}
                          </Button>
                        </TableCell>
                        <TableCell>
                          {pessoa.situacaoReligiosa.descricao}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditar(true)}>
                  Editar equipe
                </Button>
              </CardFooter>
            </Card>

            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Paróquias atendidas</CardTitle>
                <CardDescription>
                  Paróquias em que esta equipe atua
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table className="text-sm">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Paróquia</TableHead>
                      <TableHead>Cidade/UF</TableHead>
                      <TableHead>Diocese</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {equipe.paroquias && equipe.paroquias.length > 0 ? (
                      equipe.paroquias.map((paroquia) => (
                        <TableRow key={paroquia.id}>
                          <TableCell>{paroquia.descricao}</TableCell>
                          <TableCell>
                            {getCidadeLabel(paroquia.endereco) ||
                              "Não informada"}
                          </TableCell>
                          <TableCell>
                            {paroquia.diocese?.descricao ?? "Não informada"}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={3}
                          className="text-center text-gray-500"
                        >
                          Nenhuma paróquia vinculada
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {editar && (
        <EquipeForm
          urlBase={BASE_URL}
          equipe={equipe}
          pessoasComCarismaEquipe={carismaEquipe}
          tiposDeEquipe={tiposDeEquipe}
          paroquias={paroquias}
          erroParoquias={error?.message ?? null}
        />
      )}
    </div>
  );
}
