"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Combobox } from "@/components/custom/dashboard/pessoa/combobox";
import {
  extrairMensagem,
  getDioceseLabel,
  tipoTelefoneOptions,
  tituloEclesialOptions,
} from "@/lib/clero";
import { formatDateInputValue } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bispo, Diocese } from "neocatecumenal";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

type BispoFormProps = {
  urlBase: string;
  dioceses: Diocese[];
  erroDioceses?: string | null;
  registro?: Bispo;
  onSuccess?: (bispo: Bispo) => void;
};

const formSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, { message: "Informe o nome." })
    .max(100, { message: "Nome deve ter no máximo 100 caracteres." }),
  tituloEclesial: z.string().optional(),
  dataNascimento: z
    .string()
    .refine(
      (value) => value === "" || !Number.isNaN(Date.parse(value)),
      { message: "Informe uma data válida." },
    )
    .optional(),
  funcaoNaDiocese: z
    .string()
    .trim()
    .max(100, { message: "Função deve ter no máximo 100 caracteres." })
    .optional(),
  numeroTelefone: z
    .string()
    .trim()
    .max(20, { message: "Telefone deve ter no máximo 20 caracteres." })
    .optional(),
  tipoTelefone: z.string().optional(),
  email: z
    .string()
    .trim()
    .max(100, { message: "E-mail deve ter no máximo 100 caracteres." })
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      { message: "Informe um e-mail válido." },
    )
    .optional(),
  observacao: z
    .string()
    .trim()
    .max(250, { message: "Observação deve ter no máximo 250 caracteres." })
    .optional(),
  dioceseId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function buildCreatePayload(values: FormValues) {
  const payload: Record<string, unknown> = { nome: values.nome.trim() };

  if (values.tituloEclesial) payload.tituloEclesial = values.tituloEclesial;
  if (values.dataNascimento) payload.dataNascimento = values.dataNascimento;
  if (values.funcaoNaDiocese?.trim())
    payload.funcaoNaDiocese = values.funcaoNaDiocese.trim();
  if (values.numeroTelefone?.trim())
    payload.numeroTelefone = values.numeroTelefone.trim();
  if (values.tipoTelefone) payload.tipoTelefone = values.tipoTelefone;
  if (values.email?.trim()) payload.email = values.email.trim();
  if (values.observacao?.trim()) payload.observacao = values.observacao.trim();
  if (values.dioceseId) payload.dioceseId = Number(values.dioceseId);

  return payload;
}

function buildPatchPayload(values: FormValues, registro: Bispo) {
  const payload: Record<string, unknown> = {};

  if (values.nome.trim() !== registro.nome) {
    payload.nome = values.nome.trim();
  }

  const tituloEclesial = values.tituloEclesial ?? "";
  if (tituloEclesial !== (registro.tituloEclesial ?? "")) {
    payload.tituloEclesial = tituloEclesial || null;
  }

  const dataNascimento = values.dataNascimento ?? "";
  if (dataNascimento !== formatDateInputValue(registro.dataNascimento)) {
    payload.dataNascimento = dataNascimento || null;
  }

  const funcaoNaDiocese = values.funcaoNaDiocese?.trim() ?? "";
  if (funcaoNaDiocese !== (registro.funcaoNaDiocese ?? "")) {
    payload.funcaoNaDiocese = funcaoNaDiocese || null;
  }

  const numeroTelefone = values.numeroTelefone?.trim() ?? "";
  if (numeroTelefone !== (registro.numeroTelefone ?? "")) {
    payload.numeroTelefone = numeroTelefone || null;
  }

  const tipoTelefone = values.tipoTelefone ?? "";
  if (tipoTelefone !== (registro.tipoTelefone ?? "")) {
    payload.tipoTelefone = tipoTelefone || null;
  }

  const email = values.email?.trim() ?? "";
  if (email !== (registro.email ?? "")) {
    payload.email = email || null;
  }

  const observacao = values.observacao?.trim() ?? "";
  if (observacao !== (registro.observacao ?? "")) {
    payload.observacao = observacao || null;
  }

  const dioceseId = values.dioceseId ?? "";
  const dioceseAtual = registro.diocese?.id ? String(registro.diocese.id) : "";
  if (dioceseId !== dioceseAtual) {
    payload.dioceseId = dioceseId ? Number(dioceseId) : null;
  }

  return payload;
}

export default function BispoForm({
  urlBase,
  dioceses,
  erroDioceses,
  registro,
  onSuccess,
}: BispoFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: registro?.nome ?? "",
      tituloEclesial: registro?.tituloEclesial ?? "",
      dataNascimento: formatDateInputValue(registro?.dataNascimento),
      funcaoNaDiocese: registro?.funcaoNaDiocese ?? "",
      numeroTelefone: registro?.numeroTelefone ?? "",
      tipoTelefone: registro?.tipoTelefone ?? "",
      email: registro?.email ?? "",
      observacao: registro?.observacao ?? "",
      dioceseId: registro?.diocese?.id ? String(registro.diocese.id) : "",
    },
  });

  const dioceseItems = dioceses.map((diocese) => ({
    value: String(diocese.id),
    label: getDioceseLabel(diocese),
  }));

  const handleSubmit = async (values: FormValues) => {
    const payload = registro
      ? buildPatchPayload(values, registro)
      : buildCreatePayload(values);

    if (registro && Object.keys(payload).length === 0) {
      toast({
        title: "Nenhuma alteração",
        description: "Altere algum campo antes de salvar.",
      });
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(
        registro
          ? `${urlBase}/api/ambrosio/bispo/${registro.id}`
          : `${urlBase}/api/ambrosio/bispo`,
        {
          method: registro ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast({
          title: values.nome,
          description: registro
            ? "Bispo atualizado com sucesso!"
            : "Bispo cadastrado com sucesso!",
        });

        if (registro) {
          onSuccess?.((data?.data ?? data) as Bispo);
        } else {
          router.push("/dashboard/pessoas");
        }
        return;
      }

      let errorMessage =
        extrairMensagem(data) ?? "Erro desconhecido. Tente novamente.";

      if (res.status === 401 || res.status === 403) {
        errorMessage = "Você não tem permissão para cadastrar ou editar bispos.";
      }

      toast({
        title: values.nome,
        variant: "destructive",
        description: errorMessage,
      });
    } catch (error) {
      toast({
        title: values.nome,
        variant: "destructive",
        description: `Erro de conexão. Tente novamente. Detalhes: ${error}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto sm:mt-8">
      <Alert className="mb-4 border-amber-500/50 bg-amber-50 text-amber-900">
        <AlertTitle>Cadastro de bispo sem CPF</AlertTitle>
        <AlertDescription>
          Use este formulário somente para bispos que não possuem CPF. Para
          pessoas com CPF, utilize o cadastro normal de pessoa.
        </AlertDescription>
      </Alert>

      {erroDioceses && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Erro ao carregar as dioceses</AlertTitle>
          <AlertDescription>{erroDioceses}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-3"
        >
          <FormField
            control={form.control}
            name="nome"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nome do bispo ..."
                    maxLength={100}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tituloEclesial"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Título eclesial</FormLabel>
                <Select
                  onValueChange={(value) =>
                    field.onChange(value === "none" ? "" : value)
                  }
                  value={field.value || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Não informar</SelectItem>
                    {tituloEclesialOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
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
            name="dataNascimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de nascimento</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="funcaoNaDiocese"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Função na diocese</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex.: Bispo diocesano"
                    maxLength={100}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="numeroTelefone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex.: 11987654321"
                    maxLength={20}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tipoTelefone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de telefone</FormLabel>
                <Select
                  onValueChange={(value) =>
                    field.onChange(value === "none" ? "" : value)
                  }
                  value={field.value || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">Não informar</SelectItem>
                    {tipoTelefoneOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="bispo@exemplo.com"
                    maxLength={100}
                    {...field}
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
                <FormLabel>Observação</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Observações sobre o bispo ..."
                    maxLength={250}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dioceseId"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Diocese</FormLabel>
                <Combobox
                  value={field.value}
                  onChange={field.onChange}
                  items={dioceseItems}
                  placeholder="Selecione uma diocese..."
                  searchPlaceholder="Buscar diocese..."
                  emptyText="Nenhuma diocese encontrada."
                  disabled={Boolean(erroDioceses)}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Spinner />
                {registro ? "Salvando..." : "Cadastrando..."}
              </>
            ) : registro ? (
              "Salvar alterações"
            ) : (
              "Salvar"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
