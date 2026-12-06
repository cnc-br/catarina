"use client";

import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import PessoaVisitanteForm from "@/components/custom/dashboard/pessoa/form-pessoa-visitante";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { BASE_URL } from "@/lib/utils";
import { Diocese, Paroquia } from "neocatecumenal";
import { useEffect, useState } from "react";

async function getLista<T>(endpoint: string): Promise<T[]> {
  const res = await fetch(endpoint, { credentials: "include" });

  if (!res.ok) {
    throw new Error(`Requisição falhou com status ${res.status}.`);
  }

  const body = await res.json();

  if (!Array.isArray(body?.data)) {
    throw new Error("Formato de resposta inválido.");
  }

  return body.data;
}

export default function NovaPessoaVisitantePage() {
  const [paroquias, setParoquias] = useState<Paroquia[]>([]);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [erroParoquias, setErroParoquias] = useState<string | null>(null);
  const [erroDioceses, setErroDioceses] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      const [paroquiasResult, diocesesResult] = await Promise.allSettled([
        getLista<Paroquia>("/api/ambrosio/paroquia"),
        getLista<Diocese>("/api/ambrosio/diocese"),
      ]);

      if (cancelled) {
        return;
      }

      if (paroquiasResult.status === "fulfilled") {
        setParoquias(paroquiasResult.value);
      } else {
        setErroParoquias(
          "Não foi possível carregar as paróquias. Recarregue a página para tentar novamente.",
        );
      }

      if (diocesesResult.status === "fulfilled") {
        setDioceses(diocesesResult.value);
      } else {
        setErroDioceses(
          "Não foi possível carregar as dioceses. Recarregue a página para tentar novamente.",
        );
      }

      setIsLoading(false);
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageSubtitle
        title="Cadastro de pessoa sem CPF"
        subTitle="Padres e bispos visitantes"
        buttons={[
          {
            buttonText: "Voltar",
            buttonUrl: "/dashboard/pessoas",
            buttonShow: true,
            buttonVariant: "outline",
          },
        ]}
      />

      {isLoading ? (
        <SkeletonLoading mensagem="Carregando paróquias e dioceses ..." />
      ) : (
        <PessoaVisitanteForm
          urlBase={BASE_URL}
          paroquias={paroquias}
          dioceses={dioceses}
          erroParoquias={erroParoquias}
          erroDioceses={erroDioceses}
        />
      )}
    </div>
  );
}