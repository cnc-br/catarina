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
  funcaoParoquialOptions,
  getParoquiaLabel,
  tipoTelefoneOptions,
} from "@/lib/clero";
import { formatDateInputValue } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Paroquia, Presbitero } from "neocatecumenal";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

type PresbiteroFormProps = {
  urlBase: string;
  paroquias: Paroquia[];
  erroParoquias?: string | null;
  registro?: Presbitero;
  onSuccess?: (presbitero: Presbitero) => void;
};

const formSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(1, { message: "Informe o nome." })
    .max(100, { message: "Nome deve ter no máximo 100 caracteres." }),
  nomeConhecido: z
    .string()
    .trim()
    .max(100, { message: "Nome conhecido deve ter no máximo 100 caracteres." })
    .optional(),
  funcaoParoquial: z.string().optional(),
  dataNascimento: z
    .string()
    .refine(
      (value) => value === "" || !Number.isNaN(Date.parse(value)),
      { message: "Informe uma data válida." },
    )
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
  paroquiaId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function buildCreatePayload(values: FormValues) {
  const payload: Record<string, unknown> = { nome: values.nome.trim() };

  if (values.nomeConhecido?.trim())
    payload.nomeConhecido = values.nomeConhecido.trim();
  if (values.funcaoParoquial)
    payload.funcaoParoquial = values.funcaoParoquial;
  if (values.dataNascimento) payload.dataNascimento = values.dataNascimento;
  if (values.numeroTelefone?.trim())
    payload.numeroTelefone = values.numeroTelefone.trim();
  if (values.tipoTelefone) payload.tipoTelefone = values.tipoTelefone;
  if (values.email?.trim()) payload.email = values.email.trim();
  if (values.observacao?.trim()) payload.observacao = values.observacao.trim();
  if (values.paroquiaId) payload.paroquiaId = Number(values.paroquiaId);

  return payload;
}

function buildPatchPayload(values: FormValues, registro: Presbitero) {
  const payload: Record<string, unknown> = {};

  if (values.nome.trim() !== registro.nome) {
    payload.nome = values.nome.trim();
  }

  const nomeConhecido = values.nomeConhecido?.trim() ?? "";
  if (nomeConhecido !== (registro.nomeConhecido ?? "")) {
    payload.nomeConhecido = nomeConhecido || null;
  }

  const funcaoParoquial = values.funcaoParoquial ?? "";
  if (funcaoParoquial !== (registro.funcaoParoquial ?? "")) {
    payload.funcaoParoquial = funcaoParoquial || null;
  }

  const dataNascimento = values.dataNascimento ?? "";
  if (dataNascimento !== formatDateInputValue(registro.dataNascimento)) {
    payload.dataNascimento = dataNascimento || null;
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

  const paroquiaId = values.paroquiaId ?? "";
  const paroquiaAtual = registro.paroquia?.id
    ? String(registro.paroquia.id)
    : "";
  if (paroquiaId !== paroquiaAtual) {
    payload.paroquiaId = paroquiaId ? Number(paroquiaId) : null;
  }

  return payload;
}

export default function PresbiteroForm({
  urlBase,
  paroquias,
  erroParoquias,
  registro,
  onSuccess,
}: PresbiteroFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: registro?.nome ?? "",
      nomeConhecido: registro?.nomeConhecido ?? "",
      funcaoParoquial: registro?.funcaoParoquial ?? "",
      dataNascimento: formatDateInputValue(registro?.dataNascimento),
      numeroTelefone: registro?.numeroTelefone ?? "",
      tipoTelefone: registro?.tipoTelefone ?? "",
      email: registro?.email ?? "",
      observacao: registro?.observacao ?? "",
      paroquiaId: registro?.paroquia?.id ? String(registro.paroquia.id) : "",
    },
  });

  const paroquiaItems = paroquias.map((paroquia) => ({
    value: String(paroquia.id),
    label: getParoquiaLabel(paroquia),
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
          ? `${urlBase}/api/ambrosio/presbitero/${registro.id}`
          : `${urlBase}/api/ambrosio/presbitero`,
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
            ? "Presbítero atualizado com sucesso!"
            : "Presbítero cadastrado com sucesso!",
        });

        if (registro) {
          onSuccess?.((data?.data ?? data) as Presbitero);
        } else {
          router.push("/dashboard/pessoas");
        }
        return;
      }

      let errorMessage =
        extrairMensagem(data) ?? "Erro desconhecido. Tente novamente.";

      if (res.status === 401 || res.status === 403) {
        errorMessage =
          "Você não tem permissão para cadastrar ou editar presbíteros.";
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
        <AlertTitle>Cadastro de presbítero sem CPF</AlertTitle>
        <AlertDescription>
          Use este formulário somente para presbíteros que não possuem CPF. Para
          pessoas com CPF, utilize o cadastro normal de pessoa.
        </AlertDescription>
      </Alert>

      {erroParoquias && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Erro ao carregar as paróquias</AlertTitle>
          <AlertDescription>{erroParoquias}</AlertDescription>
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
                    placeholder="Nome do presbítero ..."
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
            name="nomeConhecido"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome conhecido</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex.: Pe. João"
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
            name="funcaoParoquial"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Função paroquial</FormLabel>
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
                    {funcaoParoquialOptions.map((option) => (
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
                    placeholder="presbitero@exemplo.com"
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
                    placeholder="Observações sobre o presbítero ..."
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
            name="paroquiaId"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Paróquia</FormLabel>
                <Combobox
                  value={field.value}
                  onChange={field.onChange}
                  items={paroquiaItems}
                  placeholder="Selecione uma paróquia..."
                  searchPlaceholder="Buscar paróquia..."
                  emptyText="Nenhuma paróquia encontrada."
                  disabled={Boolean(erroParoquias)}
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
