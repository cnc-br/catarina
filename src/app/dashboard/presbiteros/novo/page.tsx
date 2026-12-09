"use client";

import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import PresbiteroForm from "@/components/custom/dashboard/presbitero/form-presbitero";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { BASE_URL } from "@/lib/utils";
import { Paroquia } from "neocatecumenal";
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

export default function NovoPresbiteroPage() {
  const [paroquias, setParoquias] = useState<Paroquia[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [erroParoquias, setErroParoquias] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const lista = await getLista<Paroquia>("/api/ambrosio/paroquia");

        if (!cancelled) {
          setParoquias(lista);
        }
      } catch {
        if (!cancelled) {
          setErroParoquias(
            "Não foi possível carregar as paróquias. Recarregue a página para tentar novamente.",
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
        title="Cadastro de presbítero"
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
        <SkeletonLoading mensagem="Carregando paróquias ..." />
      ) : (
        <PresbiteroForm
          urlBase={BASE_URL}
          paroquias={paroquias}
          erroParoquias={erroParoquias}
        />
      )}
    </div>
  );
}
