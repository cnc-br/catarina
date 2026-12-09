"use client";

import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import LabelData from "@/components/custom/dashboard/pessoa/label-data";
import PresbiteroForm from "@/components/custom/dashboard/presbitero/form-presbitero";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
  extrairMensagem,
  formatarData,
  funcaoParoquialLabel,
  tipoTelefoneLabel,
} from "@/lib/clero";
import { BASE_URL } from "@/lib/utils";
import { Paroquia, Presbitero } from "neocatecumenal";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PresbiteroDetailPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const presbiteroId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [presbitero, setPresbitero] = useState<Presbitero | null>(null);
  const [paroquias, setParoquias] = useState<Paroquia[]>([]);
  const [erroParoquias, setErroParoquias] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [editar, setEditar] = useState(false);
  const [redirectNotFound, setRedirectNotFound] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (redirectNotFound) {
      router.push("/dashboard/pessoas");
    }
  }, [redirectNotFound, router]);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);

      const [presbiteroResult, paroquiasResult] = await Promise.allSettled([
        fetch(`${BASE_URL}/api/ambrosio/presbitero/${presbiteroId}`),
        fetch(`${BASE_URL}/api/ambrosio/paroquia`),
      ]);

      if (cancelled) {
        return;
      }

      if (presbiteroResult.status === "fulfilled") {
        const res = presbiteroResult.value;

        if (res.status === 404) {
          toast({
            title: "Presbítero não encontrado",
            variant: "destructive",
            description: "O presbítero solicitado não foi encontrado.",
          });
          setRedirectNotFound(true);
        } else if (res.status === 401 || res.status === 403) {
          toast({
            title: "Sem permissão",
            variant: "destructive",
            description: "Você não tem permissão para acessar este presbítero.",
          });
          setRedirectNotFound(true);
        } else if (res.status === 406) {
          toast({
            title: "Id inválido",
            variant: "destructive",
            description: "O identificador do presbítero é inválido.",
          });
          setRedirectNotFound(true);
        } else if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast({
            title: "Erro ao buscar presbítero",
            variant: "destructive",
            description:
              extrairMensagem(data) ?? "Tente novamente mais tarde.",
          });
        } else {
          const data = await res.json();
          setPresbitero(data?.data ?? data);
        }
      } else {
        toast({
          title: "Erro de conexão",
          variant: "destructive",
          description: "Não foi possível conectar ao servidor.",
        });
      }

      if (paroquiasResult.status === "fulfilled") {
        const res = paroquiasResult.value;

        if (res.ok) {
          const data = await res.json();
          setParoquias(Array.isArray(data?.data) ? data.data : []);
        } else {
          setErroParoquias(
            "Não foi possível carregar as paróquias. Recarregue a página para tentar novamente.",
          );
        }
      } else {
        setErroParoquias(
          "Não foi possível carregar as paróquias. Recarregue a página para tentar novamente.",
        );
      }

      setLoading(false);
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [presbiteroId, toast]);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const res = await fetch(
        `${BASE_URL}/api/ambrosio/presbitero/${presbiteroId}`,
        { method: "DELETE" },
      );

      if (res.ok) {
        toast({
          title: "Presbítero excluído",
          description: "Presbítero excluído com sucesso!",
        });
        router.push("/dashboard/pessoas");
        return;
      }

      let message = "Não foi possível excluir o presbítero.";
      try {
        const data = await res.json();
        message = extrairMensagem(data) ?? message;
      } catch {
        // Corpo vazio ou não-JSON: mantém a mensagem padrão.
      }

      toast({
        title: "Presbítero não foi excluído",
        variant: "destructive",
        description: message,
      });
      setDeleteDialogOpen(false);
    } catch {
      toast({
        title: "Erro de conexão",
        variant: "destructive",
        description: "Não foi possível conectar ao servidor. Tente novamente.",
      });
      setDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <SkeletonLoading mensagem="Carregando presbítero ..." />;
  }

  if (!presbitero) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <Alert variant="destructive">
          <AlertTitle>Presbítero não encontrado</AlertTitle>
          <AlertDescription>
            O presbítero solicitado não foi encontrado. Volte para a listagem de
            pessoas.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <PageSubtitle
        title={`Presbítero: ${presbitero.nome}`}
        subTitle={
          presbitero.funcaoParoquial
            ? funcaoParoquialLabel[presbitero.funcaoParoquial]
            : "Presbítero"
        }
        buttons={[
          {
            buttonText: "Voltar",
            buttonUrl: "/dashboard/pessoas",
            buttonShow: true,
            buttonVariant: "outline",
          },
        ]}
      />

      {editar ? (
        <PresbiteroForm
          urlBase={BASE_URL}
          paroquias={paroquias}
          erroParoquias={erroParoquias}
          registro={presbitero}
          onSuccess={(atualizado) => {
            setPresbitero(atualizado);
            setEditar(false);
          }}
        />
      ) : (
        <div className="max-w-lg mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>{presbitero.nome}</CardTitle>
              <CardDescription>
                {presbitero.funcaoParoquial
                  ? funcaoParoquialLabel[presbitero.funcaoParoquial]
                  : "Presbítero"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LabelData
                titulo="Nome conhecido"
                descricao={presbitero.nomeConhecido ?? "Não informado"}
              />
              <LabelData
                titulo="Função paroquial"
                descricao={
                  presbitero.funcaoParoquial
                    ? funcaoParoquialLabel[presbitero.funcaoParoquial]
                    : "Não informado"
                }
              />
              <LabelData
                titulo="Data de nascimento"
                descricao={formatarData(presbitero.dataNascimento)}
              />
              <LabelData
                titulo="Telefone"
                descricao={presbitero.numeroTelefone ?? "Não informado"}
              />
              <LabelData
                titulo="Tipo de telefone"
                descricao={
                  presbitero.tipoTelefone
                    ? tipoTelefoneLabel[presbitero.tipoTelefone]
                    : "Não informado"
                }
              />
              <LabelData
                titulo="E-mail"
                descricao={presbitero.email ?? "Não informado"}
              />
              <LabelData
                titulo="Observação"
                descricao={presbitero.observacao ?? "Não informado"}
              />
              <LabelData
                titulo="Paróquia"
                descricao={presbitero.paroquia?.descricao ?? "Não informado"}
              />
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setEditar(true)}>
                Editar dados
              </Button>
              <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
              >
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isDeleting}>
                    Excluir presbítero
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent size="sm">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir presbítero?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir o presbítero{" "}
                      {presbitero.nome}? Essa ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>
                      Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      disabled={isDeleting}
                      onClick={(event) => {
                        event.preventDefault();
                        handleDelete();
                      }}
                    >
                      {isDeleting ? "Excluindo..." : "Excluir"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
