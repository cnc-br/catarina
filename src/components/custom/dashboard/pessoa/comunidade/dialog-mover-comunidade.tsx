"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { normalizarMensagem } from "@/lib/api/ambrosio";
import { Comunidade, Paroquia } from "neocatecumenal";
import { ArrowRightLeft } from "lucide-react";

export type MotivoMovimentacao = "TRANSFERENCIA" | "CORRECAO_CADASTRO";

const MOTIVOS: { value: MotivoMovimentacao; label: string }[] = [
  { value: "TRANSFERENCIA", label: "Transferência" },
  { value: "CORRECAO_CADASTRO", label: "Cadastro feito na comunidade errada" },
];

const MENSAGENS_ERRO: Record<number, string> = {
  400: "O motivo informado é inválido.",
  401: "Sua sessão expirou. Faça login novamente.",
  403: "Você não tem permissão para mover esta pessoa.",
  404: "Comunidade de destino ou pessoa não encontrada.",
  406: "Os dados informados são inválidos.",
};

type DialogMoverComunidadeProps = {
  pessoaId: number;
  comunidadeAtual?: Comunidade | null;
  temConjuge?: boolean;
  onComunidadeMovida?: (destino: Comunidade) => void;
  triggerClassName?: string;
};

const getParoquiaLabel = (paroquia: Paroquia) => {
  const nomeParoquia = paroquia.descricao || "Paroquia sem nome";
  const cidade = paroquia.endereco?.cidade?.nome || "Cidade nao informada";

  return `${nomeParoquia} (${cidade} / ${paroquia.endereco?.cidade?.estado?.sigla || "UF nao informada"})`;
};

function renderResultadoComunidade(comunidadeEncontrada: Comunidade) {
  const etapaDaComunidade =
    comunidadeEncontrada.etapaAtual?.descricao || "não foi cadastrada";

  return (
    <div className="space-y-1 font-light">
      <p>
        Mover para a comunidade{" "}
        <strong>{comunidadeEncontrada.numeroDaComunidade}</strong> da paróquia{" "}
        <strong>{getParoquiaLabel(comunidadeEncontrada.paroquia)}</strong>.
      </p>
      <p>
        Essa comunidade possui{" "}
        <strong>{comunidadeEncontrada.quantidadeMembros || 0} irmãos</strong> e
        está na etapa <strong>{etapaDaComunidade}</strong>.
      </p>
    </div>
  );
}

export default function DialogMoverComunidade({
  pessoaId,
  comunidadeAtual,
  temConjuge,
  onComunidadeMovida,
  triggerClassName,
}: DialogMoverComunidadeProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [numeroComunidade, setNumeroComunidade] = useState("");
  const [paroquiaId, setParoquiaId] = useState("");
  const [motivo, setMotivo] = useState<MotivoMovimentacao>("TRANSFERENCIA");
  const [resultadoPesquisa, setResultadoPesquisa] = useState<ReactNode>("");
  const [paroquias, setParoquias] = useState<Paroquia[]>([]);
  const [loadingParoquias, setLoadingParoquias] = useState(false);
  const [loadingPesquisa, setLoadingPesquisa] = useState(false);
  const [loadingSalvar, setLoadingSalvar] = useState(false);
  const [destino, setDestino] = useState<Comunidade | null>(null);

  useEffect(() => {
    const getParoquias = async () => {
      setLoadingParoquias(true);

      try {
        const res = await fetch("/api/ambrosio/paroquia", {
          credentials: "include",
        });
        const data = await res.json();

        const lista = Array.isArray(data?.data) ? data.data : [];
        const ordenadas = [...lista].sort((a: Paroquia, b: Paroquia) =>
          getParoquiaLabel(a).localeCompare(getParoquiaLabel(b), "pt-BR", {
            sensitivity: "base",
          }),
        );

        setParoquias(ordenadas);
      } catch (error) {
        console.error("Erro ao listar paroquias", error);
        setParoquias([]);
      } finally {
        setLoadingParoquias(false);
      }
    };

    getParoquias();
  }, []);

  const resetForm = () => {
    setNumeroComunidade("");
    setParoquiaId("");
    setMotivo("TRANSFERENCIA");
    setResultadoPesquisa("");
    setDestino(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  };

  const handlePesquisar = async () => {
    const paroquiaSelecionada = paroquias.find(
      (paroquia) => String(paroquia.id) === paroquiaId,
    );

    if (!numeroComunidade || !paroquiaSelecionada) {
      setDestino(null);
      setResultadoPesquisa(
        "Preencha o numero da comunidade de destino e selecione uma paroquia.",
      );
      return;
    }

    setLoadingPesquisa(true);

    try {
      const res = await fetch(
        `/api/ambrosio/comunidade?paroquiaId=${paroquiaId}&numeroDaComunidade=${numeroComunidade}`,
        {
          credentials: "include",
        },
      );
      const data = await res.json();

      const comunidadeEncontrada: Comunidade | null = Array.isArray(data?.data)
        ? data.data[0]
        : data?.data;

      if (res.ok && comunidadeEncontrada) {
        setDestino(comunidadeEncontrada);
        setResultadoPesquisa(renderResultadoComunidade(comunidadeEncontrada));
      } else {
        setDestino(null);
        setResultadoPesquisa(
          "Comunidade de destino nao encontrada para os filtros informados.",
        );
      }
    } catch (error) {
      console.error("Erro ao pesquisar comunidade de destino", error);
      setDestino(null);
      setResultadoPesquisa(
        "Erro ao pesquisar comunidade de destino. Tente novamente.",
      );
    } finally {
      setLoadingPesquisa(false);
    }
  };

  const handleMover = async () => {
    if (!destino) return;

    setLoadingSalvar(true);

    try {
      const res = await fetch(
        `/api/ambrosio/comunidade/${destino.id}/pessoa/${pessoaId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ motivo }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        const fallback =
          MENSAGENS_ERRO[res.status] ??
          "Erro ao mover pessoa de comunidade. Tente novamente.";

        toast({
          title: "Erro ao mover pessoa de comunidade",
          description: normalizarMensagem(data?.message, fallback),
          variant: "destructive",
        });
        return;
      }

      const comunidadeDestino: Comunidade = data?.data ?? data;

      toast({
        title: "Pessoa movida",
        description: "Pessoa movida para a comunidade de destino com sucesso.",
      });

      setOpen(false);
      resetForm();
      onComunidadeMovida?.(comunidadeDestino);
    } catch (error) {
      console.error("Erro ao mover pessoa de comunidade", error);
      toast({
        title: "Erro ao mover pessoa de comunidade",
        description: "Erro inesperado. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoadingSalvar(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className={triggerClassName}>
          <ArrowRightLeft className="mr-2 h-4 w-4" />
          Mover para outra comunidade
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Mover para outra comunidade</DialogTitle>
          <DialogDescription>
            {comunidadeAtual
              ? `Comunidade atual: ${comunidadeAtual.numeroDaComunidade}. Informe a comunidade de destino e o motivo da movimentação.`
              : "Informe a comunidade de destino e o motivo da movimentação."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="numero-comunidade-destino">
              Numero da comunidade de destino
            </Label>
            <Input
              id="numero-comunidade-destino"
              type="number"
              min={1}
              step={1}
              placeholder="Digite um numero inteiro"
              value={numeroComunidade}
              onChange={(event) => setNumeroComunidade(event.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="paroquia-destino">Paroquia</Label>
            <Select value={paroquiaId} onValueChange={setParoquiaId}>
              <SelectTrigger id="paroquia-destino" className="w-full">
                <SelectValue
                  placeholder={
                    loadingParoquias
                      ? "Carregando paroquias..."
                      : "Selecione uma paroquia"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {paroquias.map((paroquia) => (
                  <SelectItem key={paroquia.id} value={String(paroquia.id)}>
                    {getParoquiaLabel(paroquia)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="motivo-movimentacao">Motivo</Label>
            <Select
              value={motivo}
              onValueChange={(value) =>
                setMotivo(value as MotivoMovimentacao)
              }
            >
              <SelectTrigger id="motivo-movimentacao" className="w-full">
                <SelectValue placeholder="Selecione o motivo" />
              </SelectTrigger>
              <SelectContent>
                {MOTIVOS.map((opcao) => (
                  <SelectItem key={opcao.value} value={opcao.value}>
                    {opcao.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            onClick={handlePesquisar}
            disabled={loadingPesquisa}
          >
            Pesquisar
          </Button>

          {resultadoPesquisa ? (
            <Alert className="bg-muted/40">
              {typeof resultadoPesquisa === "string" ? (
                <AlertDescription>{resultadoPesquisa}</AlertDescription>
              ) : (
                resultadoPesquisa
              )}
            </Alert>
          ) : null}

          {temConjuge ? (
            <Alert>
              <AlertDescription>
                O cônjuge será movido junto automaticamente.
              </AlertDescription>
            </Alert>
          ) : null}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleMover}
            disabled={!destino || loadingSalvar}
          >
            Mover
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
