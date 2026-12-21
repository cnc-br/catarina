import { Button } from "@/components/ui/button";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { EquipeComResponsavel } from "@/lib/equipe";
import { formatDateInputValue } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowsUpFromLine } from "lucide-react";
import { ComunidadeEtapa, Etapa } from "neocatecumenal";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

const TIPO_EQUIPE_CATEQUISTA_ID = 1;

interface PassarComunidadeDeEtapaProps {
  comunidadeId: string;
  paroquiaId: number;
  buttonDescription: string;
  etapaAtual: Etapa;
  onSuccess?: () => void;
  comunidadeEtapaId?: number;
  etapa?: ComunidadeEtapa;
}

export function PassarComunidadeDeEtapa({
  comunidadeId,
  paroquiaId,
  buttonDescription,
  etapaAtual,
  onSuccess,
  comunidadeEtapaId,
  etapa,
}: PassarComunidadeDeEtapaProps) {
  const [open, setOpen] = useState(false);
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [equipes, setEquipes] = useState<EquipeComResponsavel[]>([]);
  const [isLoadingEquipes, setIsLoadingEquipes] = useState(false);
  const [erroEquipes, setErroEquipes] = useState<string | null>(null);

  const formSchema = z.object({
    etapa: z.string().min(1, { message: "Selecione a etapa" }),
    equipeId: z.number().optional(),
    local: z
      .string()
      .max(80, { message: "Descrição deve ter no máximo 80 caracteres." })
      .optional()
      .refine((value) => !value || value.trim().length >= 2, {
        message: "Descrição deve ter no minimo 2 caracteres.",
      }),
    dataInicio: z.date().optional(),
    observacao: z.string().max(250).optional(),
  });

  const getDefaultValues = () => ({
    etapa: etapaAtual ? etapaAtual.id.toString() : "",
    equipeId: etapa?.equipe?.id,
    dataInicio: etapa?.dataInicio ? new Date(etapa.dataInicio) : undefined,
    local: etapa?.localConvivencia || "",
    observacao: etapa?.observacao || "",
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });

  useEffect(() => {
    const carregarEtapas = async () => {
      try {
        const res = await fetch("/api/ambrosio/configuracoes/etapas", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Erro ao carregar etapas");
        }

        const payload = await res.json();
        const lista = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

        const normalizadas = lista
          .map((item: Etapa) => ({
            id: Number(item.id),
            descricao: String(item.descricao ?? ""),
          }))
          .filter((item: Etapa) => Number.isFinite(item.id) && item.descricao);

        setEtapas(normalizadas);
      } catch {
        toast({
          title: "Nao foi possivel carregar etapas",
          variant: "destructive",
          description: "Tente novamente em instantes.",
        });
      }
    };

    carregarEtapas();
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelado = false;

    const carregarEquipes = async () => {
      setIsLoadingEquipes(true);
      setErroEquipes(null);

      try {
        const params = new URLSearchParams({
          paroquiaId: String(paroquiaId),
          tipoEquipeId: String(TIPO_EQUIPE_CATEQUISTA_ID),
        });

        const res = await fetch(`/api/ambrosio/equipe?${params.toString()}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Erro ao carregar equipes");
        }

        const payload = await res.json();
        const lista = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

        if (!cancelado) {
          setEquipes(lista);
        }
      } catch {
        if (!cancelado) {
          setEquipes([]);
          setErroEquipes(
            "Não foi possível carregar as equipes. Tente novamente em instantes.",
          );
        }
      } finally {
        if (!cancelado) {
          setIsLoadingEquipes(false);
        }
      }
    };

    carregarEquipes();

    return () => {
      cancelado = true;
    };
  }, [open, paroquiaId]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      form.reset(getDefaultValues());
    }
    setOpen(nextOpen);
  };

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    let url = `/api/ambrosio/comunidade/${comunidadeId}/etapa`;
    let method = "POST";

    if (comunidadeEtapaId) {
      method = "PATCH";
      url += `/${comunidadeEtapaId}`;
    }

    const etapaSelecionada = etapas.find(
      (etapaOption) => etapaOption.id.toString() === values.etapa,
    );
    const etapaDescricaoToast = etapaSelecionada?.descricao ?? values.etapa;

    const payload = {
      ...values,
      local: values.local?.trim() || undefined,
      etapa: Number(values.etapa),
    };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.status === 201 && method === "POST") {
        toast({
          title: `${etapaDescricaoToast} cadastrada!`,
          variant: "default",
          description: `Cadastrado(a) com sucesso a etapa!`,
        });
        closeDialog();
      } else if (res.status === 200 && method === "PATCH") {
        toast({
          title: `${etapaDescricaoToast} atualizada!`,
          variant: "default",
          description: `Atualizado(a) com sucesso a etapa!`,
        });
        closeDialog();
      } else {
        if (res.status === 403 || res.status === 401) {
          toast({
            title: `Etapa não foi cadastrada!`,
            variant: "destructive",
            description: `Você não tem permissão para cadastrar etapas`,
          });
        } else if (res.status === 400) {
          toast({
            title: `Etapa não foi cadastrada!`,
            variant: "destructive",
            description: `Erro: ${data.message}`,
          });
        } else {
          toast({
            title: `Etapa não foi cadastrada!`,
            variant: "destructive",
            description: `Erro: ${res.text}`,
          });
        }
      }
    } catch {
      toast({
        title: `Etapa não foi cadastrado!`,
        variant: "destructive",
        description: `Erro de conexão. Tente novamente.`,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <form>
        <DialogTrigger asChild>
          <Button variant="destructive" size="sm">
            {buttonDescription} <ArrowsUpFromLine className="ml-2" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Passar Comunidade de Etapa</DialogTitle>
            <DialogDescription className="text-red-600 font-semibold">
              Etapa atual: {etapaAtual ? etapaAtual.descricao : "Não informada"}
            </DialogDescription>
            <DialogDescription>
              Preencha as informações abaixo para confirmar a passagem de etapa
              da comunidade.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="flex flex-col gap-3"
            >
              <FormField
                control={form.control}
                name="etapa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Selecione a nova etapa</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) => field.onChange(value)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a etapa" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {etapas.map((option) => (
                          <SelectItem
                            key={option.id}
                            value={option.id.toString()}
                          >
                            {option.descricao}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="equipeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Equipe que conduziu a etapa (histórico)</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Registro histórico da equipe que fez esta etapa. Não altera
                      a equipe que leva a comunidade.
                    </p>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-10 text-center">
                              Selecionar
                            </TableHead>
                            <TableHead>Equipe</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {isLoadingEquipes ? (
                            <TableRow>
                              <TableCell
                                colSpan={2}
                                className="text-center text-muted-foreground"
                              >
                                Carregando equipes ...
                              </TableCell>
                            </TableRow>
                          ) : erroEquipes ? (
                            <TableRow>
                              <TableCell
                                colSpan={2}
                                className="text-center text-destructive"
                              >
                                {erroEquipes}
                              </TableCell>
                            </TableRow>
                          ) : equipes.length === 0 ? (
                            <TableRow>
                              <TableCell
                                colSpan={2}
                                className="text-center text-muted-foreground"
                              >
                                Nenhuma equipe encontrada para esta paróquia.
                              </TableCell>
                            </TableRow>
                          ) : (
                            equipes.map((equipe) => (
                              <TableRow key={equipe.id}>
                                <TableCell className="text-center">
                                  <input
                                    type="radio"
                                    name={field.name}
                                    aria-label={`Selecionar ${equipe.descricao}`}
                                    checked={field.value === equipe.id}
                                    onChange={() => field.onChange(equipe.id)}
                                    className="h-4 w-4 accent-primary"
                                  />
                                </TableCell>
                                <TableCell>{equipe.descricao}</TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="local"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Local da convivência</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Local que foi feito a convivência ..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dataInicio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data convivência</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        placeholder="Data da convivência"
                        value={formatDateInputValue(field.value)}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value
                              ? new Date(e.target.value)
                              : undefined,
                          )
                        }
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                        disabled={field.disabled}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observacao"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alguma observação ?</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Alguma observação sobre a etapa da comunidade ..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit">
                  {comunidadeEtapaId ? "Editar" : "Salvar"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </form>
    </Dialog>
  );

  function closeDialog() {
    setOpen(false);
    onSuccess?.();
  }
}
