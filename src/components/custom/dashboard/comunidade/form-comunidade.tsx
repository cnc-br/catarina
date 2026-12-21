import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { InfoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ComunidadeComEquipe, ComunidadePayload } from "@/lib/comunidade";
import { EquipeComResponsavel } from "@/lib/equipe";

const TIPO_EQUIPE_CATEQUISTA_ID = 1;
const SEM_EQUIPE = "none";

type ComunidadeFormProps = {
  urlBase: string;
  comunidade?: ComunidadeComEquipe;
  paroquiaId?: number;
  onSubmitSuccess?: () => void;
};

function mensagemDoErro(data: unknown, fallback: string): string {
  const message = (data as { message?: unknown } | null)?.message;

  if (Array.isArray(message) && message.length > 0) {
    return String(message[0]);
  }

  if (typeof message === "string" && message.length > 0) {
    return message;
  }

  return fallback;
}

export default function ComunidadeForm({
  urlBase,
  comunidade,
  paroquiaId,
  onSubmitSuccess,
}: ComunidadeFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [numeroDaComunidade, setNumeroDaComunidade] = useState<number>(
    comunidade?.numeroDaComunidade || 0,
  );
  const [equipes, setEquipes] = useState<EquipeComResponsavel[]>([]);
  const [carregandoEquipes, setCarregandoEquipes] = useState(false);
  const [erroEquipes, setErroEquipes] = useState<string | null>(null);

  const paroquiaIdEfetivo = paroquiaId ?? comunidade?.paroquia?.id;
  const equipeAtual = comunidade?.equipeQueLevaComunidade ?? null;
  const equipeSelecionadaInicial = String(equipeAtual?.id ?? SEM_EQUIPE);

  const opcoesEquipe = useMemo(() => {
    if (!equipeAtual) {
      return equipes;
    }

    return equipes.some((equipe) => equipe.id === equipeAtual.id)
      ? equipes
      : [equipeAtual, ...equipes];
  }, [equipes, equipeAtual]);

  const formSchema = z.object({
    quantidadeMembros: z
      .number()
      .min(1, { message: "Quantidade inválida." })
      .max(120, { message: "Quantidade inválida maxima de irmãos são 120" }),
    equipeId: z.string(),
    observacao: z.string().max(250).optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantidadeMembros: comunidade?.quantidadeMembros || 1,
      equipeId: equipeSelecionadaInicial,
      observacao: comunidade?.observacao || "",
    },
  });

  useEffect(() => {
    if (!paroquiaIdEfetivo) {
      return;
    }

    let cancelado = false;

    const carregarEquipes = async () => {
      setCarregandoEquipes(true);
      setErroEquipes(null);

      try {
        const params = new URLSearchParams({
          paroquiaId: String(paroquiaIdEfetivo),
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
          setCarregandoEquipes(false);
        }
      }
    };

    carregarEquipes();

    return () => {
      cancelado = true;
    };
  }, [paroquiaIdEfetivo]);

  useEffect(() => {
    const fetchUltimaComunidade = async () => {
      try {
        const res = await fetch(
          `${urlBase}/api/ambrosio/comunidade?paroquiaId=${paroquiaId}`,
        );
        const data = await res.json();

        if (Array.isArray(data.data) && data.data.length > 0) {
          const ultima = data.data.reduce(
            (max: ComunidadeComEquipe, item: ComunidadeComEquipe) =>
              item.numeroDaComunidade > max.numeroDaComunidade ? item : max,
          );
          const novoNumero = ultima.numeroDaComunidade + 1;
          setNumeroDaComunidade(novoNumero);
        } else {
          setNumeroDaComunidade(1);
        }
      } catch (error) {
        console.error("Erro ao buscar última comunidade:", error);
      }
    };

    if (!comunidade) {
      fetchUltimaComunidade();
    }
  }, [urlBase, paroquiaId, comunidade]);

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    let url = `${urlBase}/api/ambrosio/comunidade`;
    let method = "POST";

    if (comunidade) {
      url = `${url}/${comunidade.id}`;
      method = "PATCH";
    }

    const { equipeId: equipeSelecionada, ...demaisCampos } = values;

    const payload: ComunidadePayload = {
      ...demaisCampos,
      paroquiaId,
      numeroDaComunidade,
    };

    if (equipeSelecionada !== equipeSelecionadaInicial) {
      payload.equipeId =
        equipeSelecionada === SEM_EQUIPE ? null : Number(equipeSelecionada);
    }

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
          title: `Comunidade ${numeroDaComunidade}`,
          variant: "default",
          description: `Cadastrado(a) com sucesso!`,
        });
        router.push(`/dashboard/comunidades/${data.id}`);
      } else if (res.status === 200 && method === "PATCH") {
        toast({
          title: `Comunidade ${numeroDaComunidade}`,
          variant: "default",
          description: `Editado(a) com sucesso!`,
        });
        // Não redirecionamos na edição, apenas reabilitamos o botão
        setIsLoading(false);
        onSubmitSuccess?.();
      } else {
        if (res.status === 403 || res.status === 401) {
          toast({
            title: `Comunidade ${numeroDaComunidade} não foi cadastrado!`,
            variant: "destructive",
            description: `Você não tem permissão para cadastro`,
          });
        } else if (res.status === 400) {
          toast({
            title: `Comunidade ${numeroDaComunidade} não foi cadastrado!`,
            variant: "destructive",
            description: `Erro: ${mensagemDoErro(data, "Equipe inválida.")}`,
          });
        } else if (res.status === 404) {
          toast({
            title: `Comunidade ${numeroDaComunidade} não foi cadastrado!`,
            variant: "destructive",
            description: mensagemDoErro(
              data,
              payload.equipeId !== undefined
                ? "Equipe não encontrada. Selecione outra equipe."
                : "Comunidade não encontrada.",
            ),
          });
        } else {
          toast({
            title: `Comunidade ${numeroDaComunidade} não foi cadastrado!`,
            variant: "destructive",
            description: `Erro ${res.status}: ${mensagemDoErro(data, res.statusText || "tente novamente.")}`,
          });
        }
        setIsLoading(false);
      }
    } catch {
      toast({
        title: `Comunidade ${numeroDaComunidade} não foi cadastrado!`,
        variant: "destructive",
        description: `Erro de conexão. Tente novamente.`,
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto sm:mt-8">
      <div className="text-2xl my-2 flex items-center gap-2">
        {comunidade
          ? "Editando comunidade número:"
          : "Criando comunidade número:"}

        <Badge>{numeroDaComunidade}</Badge>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-3"
        >
          <FormField
            control={form.control}
            name="quantidadeMembros"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade de irmãos</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Quantidade de membros na comunidade ..."
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="equipeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipe que leva a comunidade</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a equipe" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value={SEM_EQUIPE}>Sem equipe</SelectItem>
                    {opcoesEquipe.map((equipe) => (
                      <SelectItem key={equipe.id} value={String(equipe.id)}>
                        {equipe.descricao}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Equipe de catequistas que evangeliza e acompanha esta
                  comunidade. Não é a lista de catequistas eleitos pela própria
                  comunidade (carismas).
                </p>
                {carregandoEquipes && (
                  <p className="text-xs text-muted-foreground">
                    Carregando equipes ...
                  </p>
                )}
                {!carregandoEquipes && erroEquipes && (
                  <p className="text-xs text-destructive">{erroEquipes}</p>
                )}
                {!carregandoEquipes &&
                  !erroEquipes &&
                  opcoesEquipe.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      Nenhuma equipe encontrada para esta paróquia.
                    </p>
                  )}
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

          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              comunidade ? (
                <>
                  <Spinner />
                  &quot;Salvando...&quot;
                </>
              ) : (
                <>
                  <Spinner />
                  &quot;Cadastrando...&quot;
                </>
              )
            ) : (
              "Salvar"
            )}
          </Button>

          {!comunidade && (
            <div className="flex items-center space-x-2 text-slate-700 text-sm">
              <InfoIcon size={"52"} />
              <p>
                Após o cadastro inicial, você poderá configurar as etapas, os
                carismas e os demais dados da comunidade.
              </p>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}
