import * as z from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { getCidadeLabel } from "@/lib/clero";
import { EquipeComResponsavel } from "@/lib/equipe";
import { useRouter } from "next/navigation";
import {
  CarismaEquipe,
  Paroquia,
  TipoCarismaEnum,
  TipoEquipe,
} from "neocatecumenal";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { X, Plus } from "lucide-react";

type EquipeFormProps = {
  urlBase: string;
  equipe?: EquipeComResponsavel;
  tiposDeEquipe: TipoEquipe[];
  pessoasComCarismaEquipe: CarismaEquipe[];
  paroquias: Paroquia[];
  erroParoquias?: string | null;
};

export default function EquipeForm({
  urlBase,
  equipe,
  tiposDeEquipe,
  pessoasComCarismaEquipe,
  paroquias,
  erroParoquias,
}: EquipeFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCarismas, setSelectedCarismas] = useState<CarismaEquipe[]>(
    () => {
      if (!equipe) {
        return [];
      }

      const equipePessoaIds = new Set(equipe.pessoas.map((pessoa) => pessoa.id));

      return pessoasComCarismaEquipe.filter((carisma) =>
        equipePessoaIds.has(carisma.pessoa.id),
      );
    },
  );
  const [selectedParoquias, setSelectedParoquias] = useState<number[]>(
    () => equipe?.paroquias?.map((paroquia) => paroquia.id) ?? [],
  );
  const [responsavelId, setResponsavelId] = useState<number | undefined>(
    () => equipe?.responsavelId,
  );
  const [searchCarismaEquipe, setSearchCarismaEquipe] = useState("");

  const equipesCarismaOrdenados = [...pessoasComCarismaEquipe].sort((a, b) =>
    a.pessoa.nome.localeCompare(b.pessoa.nome),
  );

  const carismasFiltrados = searchCarismaEquipe.trim()
    ? equipesCarismaOrdenados.filter((c) =>
        c.pessoa.nome.toLowerCase().includes(searchCarismaEquipe.toLowerCase()),
      )
    : [];

  const carismasMostrados = carismasFiltrados.slice(0, 10);

  const adicionarEquipe = (carisma: CarismaEquipe) => {
    const jaAdicionado = selectedCarismas.some((c) => c.id === carisma.id);
    if (!jaAdicionado) {
      setSelectedCarismas([...selectedCarismas, carisma]);
    }
  };

  const removerPessoaEquipe = (id: number) => {
    const carisma = selectedCarismas.find((c) => c.id === id);
    setSelectedCarismas(selectedCarismas.filter((c) => c.id !== id));
    if (carisma && carisma.pessoa.id === responsavelId) {
      setResponsavelId(undefined);
    }
  };

  const toggleParoquia = (id: number) => {
    setSelectedParoquias((current) =>
      current.includes(id)
        ? current.filter((paroquiaId) => paroquiaId !== id)
        : [...current, id],
    );
  };

  const TIPO_CARISMA_LABEL: Record<TipoCarismaEnum, string> = {
    [TipoCarismaEnum.PRIMITIVO]: "Primitivo",
    [TipoCarismaEnum.SERVICO]: "Serviço",
    [TipoCarismaEnum.VINCULADO]: "Vinculado",
  };

  const rotuloTipoCarisma = (tipo: TipoCarismaEnum) =>
    TIPO_CARISMA_LABEL[tipo] ?? tipo;

  const formSchema = z.object({
    tipoEquipe: z.string().min(1, { message: "Tipo de equipe é obrigatório." }),
    numeroEquipeNaComunidade: z
      .string()
      .regex(/^\d+$/, {
        message: "Número da equipe deve ser um número inteiro.",
      })
      .refine((value) => Number(value) >= 1, {
        message: "Número da equipe deve ser maior que zero.",
      }),
    observacao: z
      .string()
      .max(255, { message: "Observação deve ter no máximo 255 caracteres." })
      .optional(),
    pessoasComCarismaEquipeId: z.array(z.number()),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tipoEquipe: equipe?.tipoEquipe.id.toString() || "",
      numeroEquipeNaComunidade: String(equipe?.numeroEquipeNaComunidade ?? 1),
      observacao: equipe?.observacao || "",
      pessoasComCarismaEquipeId: [],
    },
  });

  type SubmitValues = Omit<
    z.infer<typeof formSchema>,
    "numeroEquipeNaComunidade"
  > & {
    numeroEquipeNaComunidade: number;
    responsavelId: number;
    paroquias: number[];
  };

  const handleFormSubmit = (baseValues: z.infer<typeof formSchema>) => {
    if (!responsavelId) {
      toast({
        title: "Selecione o responsável",
        variant: "destructive",
        description:
          "Escolha um responsável entre os catequistas selecionados.",
      });
      return;
    }

    if (selectedParoquias.length === 0) {
      toast({
        title: "Selecione ao menos uma paróquia",
        variant: "destructive",
        description:
          "A equipe precisa estar vinculada a pelo menos uma paróquia.",
      });
      return;
    }

    const values: SubmitValues = {
      ...baseValues,
      numeroEquipeNaComunidade: parseInt(baseValues.numeroEquipeNaComunidade, 10),
      responsavelId,
      pessoasComCarismaEquipeId: selectedCarismas.map((c) => c.pessoa.id),
      paroquias: selectedParoquias,
    };
    return handleSubmit(values);
  };

  const rotuloEquipe = equipe?.descricao ?? "Equipe";

  const handleSubmit = async (values: SubmitValues) => {
    setIsLoading(true);

    let url = `${urlBase}/api/ambrosio/equipe`;
    let method = "POST";

    if (equipe) {
      url = `${url}/${equipe.id}`;
      method = "PATCH";
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (res.status === 201 && method === "POST") {
        toast({
          title: `${data.data?.descricao ?? rotuloEquipe}`,
          variant: "default",
          description: `Cadastrado(a) com sucesso!`,
        });
        router.push(`/dashboard/equipes/${data.data.id}`);
      } else if (res.status === 200 && method === "PATCH") {
        toast({
          title: `${rotuloEquipe}`,
          variant: "default",
          description: `Editado(a) com sucesso!`,
        });
        // Não redirecionamos na edição, apenas reabilitamos o botão
        setIsLoading(false);
      } else {
        if (res.status === 403 || res.status === 401) {
          toast({
            title: `${rotuloEquipe} não foi cadastrado!`,
            variant: "destructive",
            description: `Você não tem permissão para cadastro / edição`,
          });
        } else if (res.status === 400) {
          toast({
            title: `${rotuloEquipe} não foi cadastrado!`,
            variant: "destructive",
            description: `Erro: ${data.message}`,
          });
        } else {
          toast({
            title: `${rotuloEquipe} não foi cadastrado!`,
            variant: "destructive",
            description: `Erro: ${res.statusText} (${res.status})`,
          });
        }
        setIsLoading(false);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast({
        title: `${rotuloEquipe} não foi cadastrado!`,
        variant: "destructive",
        description: `Erro de conexão. Tente novamente. ${error.message}`,
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto sm:mt-8">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleFormSubmit)}
          className="flex flex-col gap-3"
        >
          <FormField
            control={form.control}
            name="tipoEquipe"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Equipe</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={equipe?.tipoEquipe.id.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tiposDeEquipe.map((tipoEquipe) => (
                      <SelectItem
                        key={tipoEquipe.descricao}
                        value={tipoEquipe.id.toString()}
                      >
                        {tipoEquipe.descricao}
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
            name="observacao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observação</FormLabel>
                <FormControl>
                  <Input placeholder="Observação ..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {erroParoquias && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Erro ao carregar as paróquias</AlertTitle>
              <AlertDescription>{erroParoquias}</AlertDescription>
            </Alert>
          )}

          <div className="mt-6">
            <FormLabel>Paróquias atendidas</FormLabel>
            <div className="border rounded-md mt-2">
              <Table className="text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>Paróquia</TableHead>
                    <TableHead>Cidade/UF</TableHead>
                    <TableHead>Diocese</TableHead>
                    <TableHead className="w-24 text-center">
                      Selecionar
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paroquias.length > 0 ? (
                    paroquias.map((paroquia) => (
                      <TableRow key={paroquia.id}>
                        <TableCell>{paroquia.descricao}</TableCell>
                        <TableCell>
                          {getCidadeLabel(paroquia.endereco) || "Não informada"}
                        </TableCell>
                        <TableCell>
                          {paroquia.diocese?.descricao ?? "Não informada"}
                        </TableCell>
                        <TableCell className="text-center">
                          <input
                            type="checkbox"
                            aria-label={`Selecionar ${paroquia.descricao}`}
                            checked={selectedParoquias.includes(paroquia.id)}
                            onChange={() => toggleParoquia(paroquia.id)}
                            className="h-4 w-4 accent-primary"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-gray-500"
                      >
                        Nenhuma paróquia disponível
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {selectedParoquias.length === 0 && !erroParoquias && (
              <p className="mt-2 text-sm text-muted-foreground">
                Selecione ao menos uma paróquia atendida pela equipe.
              </p>
            )}
          </div>

          {/* Tabela de Catequistas Disponíveis */}
          <div className="mt-6">
            <FormLabel>Catequistas Disponíveis</FormLabel>
            <Input
              placeholder="Buscar catequista..."
              value={searchCarismaEquipe}
              onChange={(e) => setSearchCarismaEquipe(e.target.value)}
              className="mt-2 mb-2"
            />
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              {searchCarismaEquipe.trim()
                ? `${carismasFiltrados.length} resultado${
                    carismasFiltrados.length !== 1 ? "s" : ""
                  } encontrado${
                    carismasFiltrados.length !== 1 ? "s" : ""
                  } - Mostrando ${carismasMostrados.length} de ${
                    carismasFiltrados.length
                  }`
                : "Digite para buscar catequistas"}
            </div>
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead className="w-20 text-center">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchCarismaEquipe.trim() &&
                  carismasMostrados.length > 0 ? (
                    carismasMostrados.map((equipeCarisma) => (
                      <TableRow key={equipeCarisma.id}>
                        <TableCell>{equipeCarisma.pessoa.nome}</TableCell>
                        <TableCell className="text-center">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => adicionarEquipe(equipeCarisma)}
                            disabled={selectedCarismas.some(
                              (c) => c.id === equipeCarisma.id,
                            )}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : searchCarismaEquipe.trim() &&
                    carismasFiltrados.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="text-center text-gray-500"
                      >
                        Nenhum catequista encontrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="text-center text-gray-500"
                      >
                        Digite no campo acima para buscar catequistas
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <FormLabel>Responsável</FormLabel>
            <Select
              value={responsavelId ? String(responsavelId) : ""}
              onValueChange={(value) => setResponsavelId(Number(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o responsável" />
              </SelectTrigger>
              <SelectContent>
                {selectedCarismas.map((carisma) => (
                  <SelectItem
                    key={carisma.pessoa.id}
                    value={String(carisma.pessoa.id)}
                  >
                    {carisma.pessoa.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedCarismas.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Selecione ao menos um catequista para escolher o responsável.
              </p>
            )}
          </div>

          <FormField
            control={form.control}
            name="numeroEquipeNaComunidade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Número da equipe na comunidade</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    placeholder="1"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading || Boolean(erroParoquias)}
          >
            {isLoading ? (
              equipe ? (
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

          {/* Tabela de Catequistas Selecionados */}
          <div className="mt-6">
            <FormLabel>Catequistas selecionados</FormLabel>
            <div className="border rounded-md mt-2">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Casal</TableHead>
                    <TableHead>Carisma</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="w-20 text-center">Remover</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedCarismas.length > 0 ? (
                    selectedCarismas.map((catequista) => (
                      <TableRow key={catequista.id}>
                        <TableCell>{catequista.pessoa.nome}</TableCell>
                        <TableCell>
                          {catequista.pessoa.casal ? "Sim" : "Não"}
                        </TableCell>
                        <TableCell>{catequista.carisma.descricao}</TableCell>
                        <TableCell>
                          {rotuloTipoCarisma(catequista.carisma.tipo)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => removerPessoaEquipe(catequista.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-gray-500"
                      >
                        Nenhum catequista selecionado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
