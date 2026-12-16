"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { toast } from "@/components/ui/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { Etapa, ParteEtapaEnum } from "neocatecumenal";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  EtapaFormValues,
  etapaFormSchema,
  partesEtapaOptions,
} from "./etapa-form-schema";

interface EtapaDialogProps {
  etapa: Etapa | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function EtapaDialog({
  etapa,
  open,
  onOpenChange,
  onSuccess,
}: EtapaDialogProps) {
  const modoEdicao = etapa !== null;

  const form = useForm<EtapaFormValues>({
    resolver: zodResolver(etapaFormSchema),
    defaultValues: {
      descricao: "",
      parteEtapa: undefined,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        descricao: etapa?.descricao ?? "",
        parteEtapa: etapa?.parteEtapa ?? undefined,
      });
    }
  }, [etapa, open, form]);

  const handleSubmit = async (values: EtapaFormValues) => {
    const url = etapa
      ? `/api/ambrosio/configuracoes/etapas/${etapa.id}`
      : "/api/ambrosio/configuracoes/etapas";

    try {
      const res = await fetch(url, {
        method: modoEdicao ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (res.ok) {
        toast({
          title: modoEdicao ? "Etapa atualizada!" : "Etapa cadastrada!",
          description: `A etapa "${values.descricao}" foi ${
            modoEdicao ? "atualizada" : "cadastrada"
          } com sucesso.`,
        });
        onOpenChange(false);
        onSuccess?.();
      } else {
        const data = await res.json().catch(() => null);
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;

        toast({
          title: modoEdicao
            ? "Etapa não foi atualizada!"
            : "Etapa não foi cadastrada!",
          variant: "destructive",
          description: message ?? `Erro: ${res.status}`,
        });
      }
    } catch {
      toast({
        title: modoEdicao
          ? "Etapa não foi atualizada!"
          : "Etapa não foi cadastrada!",
        variant: "destructive",
        description: "Erro de conexão. Tente novamente.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{modoEdicao ? "Editar etapa" : "Nova etapa"}</DialogTitle>
          <DialogDescription>
            {modoEdicao
              ? "Atualize a descrição e a parte da etapa selecionada."
              : "Informe a descrição e a parte da nova etapa."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="descricao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Exemplo: Primeiro Escrutínio"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parteEtapa"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parte da etapa</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? ""}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione a parte da etapa" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {partesEtapaOptions.map((option) => (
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={form.formState.isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
