"use client";

import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { Diocese, Paroquia } from "neocatecumenal";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

type PessoaVisitanteFormProps = {
  urlBase: string;
  paroquias: Paroquia[];
  dioceses: Diocese[];
  erroParoquias?: string | null;
  erroDioceses?: string | null;
};

const tipoOptions = [
  { value: "PADRE", label: "Padre" },
  { value: "BISPO", label: "Bispo" },
] as const;

const formSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(2, { message: "Nome deve ter no mínimo 2 caracteres." })
      .max(150, { message: "Nome deve ter no máximo 150 caracteres." }),
    descricao: z
      .string()
      .trim()
      .min(2, { message: "Descrição deve ter no mínimo 2 caracteres." })
      .max(255, { message: "Descrição deve ter no máximo 255 caracteres." }),
    tipo: z.enum(["PADRE", "BISPO"], { message: "Campo obrigatório" }),
    paroquiaId: z.string().optional(),
    dioceseId: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.tipo === "PADRE") {
      if (!values.paroquiaId) {
        ctx.addIssue({
          code: "custom",
          path: ["paroquiaId"],
          message: "Selecione a paróquia.",
        });
      }

      if (values.dioceseId) {
        ctx.addIssue({
          code: "custom",
          path: ["dioceseId"],
          message: "Diocese não é permitida para padre.",
        });
      }
    }

    if (values.tipo === "BISPO") {
      if (!values.dioceseId) {
        ctx.addIssue({
          code: "custom",
          path: ["dioceseId"],
          message: "Selecione a diocese.",
        });
      }

      if (values.paroquiaId) {
        ctx.addIssue({
          code: "custom",
          path: ["paroquiaId"],
          message: "Paróquia não é permitida para bispo.",
        });
      }
    }
  });

function getCidadeLabel(endereco?: {
  cidade?: { nome?: string; estado?: { sigla?: string } };
}) {
  const cidade = endereco?.cidade;
  if (!cidade?.nome) {
    return "";
  }

  return `${cidade.nome}${cidade.estado?.sigla ? `/${cidade.estado.sigla}` : ""}`;
}

function getParoquiaLabel(paroquia: Paroquia) {
  const cidade = getCidadeLabel(paroquia.endereco);
  const diocese = paroquia.diocese?.descricao;

  return [paroquia.descricao, diocese, cidade]
    .filter(Boolean)
    .join(" - ");
}

function getDioceseLabel(diocese: Diocese) {
  const cidade = getCidadeLabel(diocese.endereco);

  return cidade ? `${diocese.descricao} - ${cidade}` : diocese.descricao;
}

function extrairMensagem(data: unknown) {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;

    if (Array.isArray(message)) {
      return message.join(" ");
    }

    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }

  return null;
}

export default function PessoaVisitanteForm({
  urlBase,
  paroquias,
  dioceses,
  erroParoquias,
  erroDioceses,
}: PessoaVisitanteFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [openVinculo, setOpenVinculo] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      descricao: "",
      tipo: "PADRE",
      paroquiaId: "",
      dioceseId: "",
    },
  });

  const tipoSelecionado = useWatch({
    control: form.control,
    name: "tipo",
  });

  const erroListaAtual =
    tipoSelecionado === "PADRE" ? erroParoquias : erroDioceses;

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);

    const payload =
      values.tipo === "PADRE"
        ? {
            nome: values.nome.trim(),
            descricao: values.descricao.trim(),
            tipo: values.tipo,
            paroquiaId: Number(values.paroquiaId),
          }
        : {
            nome: values.nome.trim(),
            descricao: values.descricao.trim(),
            tipo: values.tipo,
            dioceseId: Number(values.dioceseId),
          };

    try {
      const res = await fetch(`${urlBase}/api/ambrosio/pessoa-visitante`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        toast({
          title: values.nome,
          variant: "default",
          description: "Pessoa sem CPF cadastrada com sucesso!",
        });
        router.push("/dashboard/pessoas");
        return;
      }

      let errorMessage =
        extrairMensagem(data) ?? "Erro desconhecido. Tente novamente.";

      if (res.status === 401 || res.status === 403) {
        errorMessage =
          "Você não tem permissão para cadastrar pessoa sem CPF.";
      }

      toast({
        title: values.nome,
        variant: "destructive",
        description: errorMessage,
      });
      setIsLoading(false);
    } catch (error) {
      toast({
        title: values.nome,
        variant: "destructive",
        description: `Erro de conexão. Tente novamente. Detalhes: ${error}`,
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto sm:mt-8">
      <Alert className="mb-4 border-amber-500/50 bg-amber-50 text-amber-900">
        <TriangleAlert className="h-4 w-4" />
        <AlertTitle>Cadastro apenas para pessoas sem CPF</AlertTitle>
        <AlertDescription>
          Use este formulário somente para padres e bispos que não possuem CPF.
          Para pessoas com CPF, utilize o cadastro normal de pessoa.
        </AlertDescription>
      </Alert>

      {erroListaAtual && (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Erro ao carregar as opções de vínculo</AlertTitle>
          <AlertDescription>{erroListaAtual}</AlertDescription>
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
                    placeholder="Nome do padre ou bispo ..."
                    maxLength={150}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="descricao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex.: Diocese de São Paulo"
                    maxLength={255}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tipo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.setValue("paroquiaId", "", {
                      shouldValidate: true,
                    });
                    form.setValue("dioceseId", "", {
                      shouldValidate: true,
                    });
                  }}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tipoOptions.map((tipo) => (
                      <SelectItem key={tipo.value} value={tipo.value}>
                        {tipo.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {tipoSelecionado === "PADRE" ? (
            <FormField
              control={form.control}
              name="paroquiaId"
              render={({ field }) => {
                const paroquiaSelecionada = paroquias.find(
                  (paroquia) => paroquia.id.toString() === field.value,
                );

                return (
                  <FormItem className="flex flex-col">
                    <FormLabel>Paróquia</FormLabel>
                    <Popover
                      open={openVinculo}
                      onOpenChange={setOpenVinculo}
                    >
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={openVinculo}
                            disabled={Boolean(erroParoquias)}
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            <span className="truncate text-left">
                              {paroquiaSelecionada
                                ? getParoquiaLabel(paroquiaSelecionada)
                                : "Selecione uma paróquia..."}
                            </span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Buscar paróquia..." />
                          <CommandList>
                            <CommandEmpty>
                              Nenhuma paróquia encontrada.
                            </CommandEmpty>
                            <CommandGroup>
                              {paroquias.map((paroquia) => {
                                const label = getParoquiaLabel(paroquia);

                                return (
                                  <CommandItem
                                    key={paroquia.id}
                                    value={label}
                                    onSelect={() => {
                                      field.onChange(
                                        paroquia.id.toString(),
                                      );
                                      setOpenVinculo(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        paroquia.id.toString() === field.value
                                          ? "opacity-100"
                                          : "opacity-0",
                                      )}
                                    />
                                    {label}
                                  </CommandItem>
                                );
                              })}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          ) : (
            <FormField
              control={form.control}
              name="dioceseId"
              render={({ field }) => {
                const dioceseSelecionada = dioceses.find(
                  (diocese) => diocese.id.toString() === field.value,
                );

                return (
                  <FormItem className="flex flex-col">
                    <FormLabel>Diocese</FormLabel>
                    <Popover
                      open={openVinculo}
                      onOpenChange={setOpenVinculo}
                    >
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={openVinculo}
                            disabled={Boolean(erroDioceses)}
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            <span className="truncate text-left">
                              {dioceseSelecionada
                                ? getDioceseLabel(dioceseSelecionada)
                                : "Selecione uma diocese..."}
                            </span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Buscar diocese..." />
                          <CommandList>
                            <CommandEmpty>
                              Nenhuma diocese encontrada.
                            </CommandEmpty>
                            <CommandGroup>
                              {dioceses.map((diocese) => {
                                const label = getDioceseLabel(diocese);

                                return (
                                  <CommandItem
                                    key={diocese.id}
                                    value={label}
                                    onSelect={() => {
                                      field.onChange(
                                        diocese.id.toString(),
                                      );
                                      setOpenVinculo(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        diocese.id.toString() === field.value
                                          ? "opacity-100"
                                          : "opacity-0",
                                      )}
                                    />
                                    {label}
                                  </CommandItem>
                                );
                              })}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          )}

          <Button
            type="submit"
            disabled={isLoading || Boolean(erroListaAtual)}
          >
            {isLoading ? (
              <>
                <Spinner />
                &quot;Cadastrando...&quot;
              </>
            ) : (
              "Salvar"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}