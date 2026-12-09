"use client";

import BispoForm from "@/components/custom/dashboard/bispo/form-bispo";
import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { BASE_URL } from "@/lib/utils";
import { Diocese } from "neocatecumenal";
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

export default function NovoBispoPage() {
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [erroDioceses, setErroDioceses] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const lista = await getLista<Diocese>("/api/ambrosio/diocese");

        if (!cancelled) {
          setDioceses(lista);
        }
      } catch {
        if (!cancelled) {
          setErroDioceses(
            "Não foi possível carregar as dioceses. Recarregue a página para tentar novamente.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageSubtitle
        title="Cadastro de bispo"
        subTitle="Pessoa sem CPF"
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
        <SkeletonLoading mensagem="Carregando dioceses ..." />
      ) : (
        <BispoForm
          urlBase={BASE_URL}
          dioceses={dioceses}
          erroDioceses={erroDioceses}
        />
      )}
    </div>
  );
}
