"use client";

import BispoForm from "@/components/custom/dashboard/bispo/form-bispo";
import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import LabelData from "@/components/custom/dashboard/pessoa/label-data";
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
  tipoTelefoneLabel,
  tituloEclesialLabel,
} from "@/lib/clero";
import { BASE_URL } from "@/lib/utils";
import { Bispo, Diocese } from "neocatecumenal";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BispoDetailPage() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const bispoId = Array.isArray(params.id) ? params.id[0] : params.id;

  const [bispo, setBispo] = useState<Bispo | null>(null);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [erroDioceses, setErroDioceses] = useState<string | null>(null);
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

      const [bispoResult, diocesesResult] = await Promise.allSettled([
        fetch(`${BASE_URL}/api/ambrosio/bispo/${bispoId}`),
        fetch(`${BASE_URL}/api/ambrosio/diocese`),
      ]);

      if (cancelled) {
        return;
      }

      if (bispoResult.status === "fulfilled") {
        const res = bispoResult.value;

        if (res.status === 404) {
          toast({
            title: "Bispo não encontrado",
            variant: "destructive",
            description: "O bispo solicitado não foi encontrado.",
          });
          setRedirectNotFound(true);
        } else if (res.status === 401 || res.status === 403) {
          toast({
            title: "Sem permissão",
            variant: "destructive",
            description: "Você não tem permissão para acessar este bispo.",
          });
          setRedirectNotFound(true);
        } else if (res.status === 406) {
          toast({
            title: "Id inválido",
            variant: "destructive",
            description: "O identificador do bispo é inválido.",
          });
          setRedirectNotFound(true);
        } else if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast({
            title: "Erro ao buscar bispo",
            variant: "destructive",
            description:
              extrairMensagem(data) ?? "Tente novamente mais tarde.",
          });
        } else {
          const data = await res.json();
          setBispo(data?.data ?? data);
        }
      } else {
        toast({
          title: "Erro de conexão",
          variant: "destructive",
          description: "Não foi possível conectar ao servidor.",
        });
      }

      if (diocesesResult.status === "fulfilled") {
        const res = diocesesResult.value;

        if (res.ok) {
          const data = await res.json();
          setDioceses(Array.isArray(data?.data) ? data.data : []);
        } else {
          setErroDioceses(
            "Não foi possível carregar as dioceses. Recarregue a página para tentar novamente.",
          );
        }
      } else {
        setErroDioceses(
          "Não foi possível carregar as dioceses. Recarregue a página para tentar novamente.",
        );
      }

      setLoading(false);
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [bispoId, toast]);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const res = await fetch(`${BASE_URL}/api/ambrosio/bispo/${bispoId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        toast({
          title: "Bispo excluído",
          description: "Bispo excluído com sucesso!",
        });
        router.push("/dashboard/pessoas");
        return;
      }

      let message = "Não foi possível excluir o bispo.";
      try {
        const data = await res.json();
        message = extrairMensagem(data) ?? message;
      } catch {
        // Corpo vazio ou não-JSON: mantém a mensagem padrão.
      }

      toast({
        title: "Bispo não foi excluído",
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
    return <SkeletonLoading mensagem="Carregando bispo ..." />;
  }

  if (!bispo) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <Alert variant="destructive">
          <AlertTitle>Bispo não encontrado</AlertTitle>
          <AlertDescription>
            O bispo solicitado não foi encontrado. Volte para a listagem de
            pessoas.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div>
      <PageSubtitle
        title={`Bispo: ${bispo.nome}`}
        subTitle={
          bispo.tituloEclesial
            ? tituloEclesialLabel[bispo.tituloEclesial]
            : "Bispo"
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
        <BispoForm
          urlBase={BASE_URL}
          dioceses={dioceses}
          erroDioceses={erroDioceses}
          registro={bispo}
          onSuccess={(atualizado) => {
            setBispo(atualizado);
            setEditar(false);
          }}
        />
      ) : (
        <div className="max-w-lg mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>{bispo.nome}</CardTitle>
              <CardDescription>
                {bispo.tituloEclesial
                  ? tituloEclesialLabel[bispo.tituloEclesial]
                  : "Bispo"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LabelData
                titulo="Título eclesial"
                descricao={
                  bispo.tituloEclesial
                    ? tituloEclesialLabel[bispo.tituloEclesial]
                    : "Não informado"
                }
              />
              <LabelData
                titulo="Data de nascimento"
                descricao={formatarData(bispo.dataNascimento)}
              />
              <LabelData
                titulo="Função na diocese"
                descricao={bispo.funcaoNaDiocese ?? "Não informado"}
              />
              <LabelData
                titulo="Telefone"
                descricao={bispo.numeroTelefone ?? "Não informado"}
              />
              <LabelData
                titulo="Tipo de telefone"
                descricao={
                  bispo.tipoTelefone
                    ? tipoTelefoneLabel[bispo.tipoTelefone]
                    : "Não informado"
                }
              />
              <LabelData
                titulo="E-mail"
                descricao={bispo.email ?? "Não informado"}
              />
              <LabelData
                titulo="Observação"
                descricao={bispo.observacao ?? "Não informado"}
              />
              <LabelData
                titulo="Diocese"
                descricao={bispo.diocese?.descricao ?? "Não informado"}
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
                    Excluir bispo
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent size="sm">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir bispo?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir o bispo {bispo.nome}? Essa
                      ação não pode ser desfeita.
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
