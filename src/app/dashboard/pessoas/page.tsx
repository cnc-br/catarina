"use client";

import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import ListPessoa from "@/components/custom/dashboard/pessoa/list-pessoa";
import UnauthorizedAccessAlert from "@/components/custom/ui/AlertSemCadastroOuPermissao";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { BASE_URL } from "@/lib/utils";
import type { PessoaListagem } from "@/lib/pessoa-listagem";
import { useEffect, useState } from "react";

export default function PessoaPage() {
  const [pessoas, setPessoas] = useState<PessoaListagem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getPessoas = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/ambrosio/pessoa`, {
          credentials: "include",
        });

        const data = await res.json();
        setPessoas(Array.isArray(data.data) ? data.data : []);
      } catch (error) {
        console.error("Erro ao buscar pessoas", error);
      } finally {
        setLoading(false);
      }
    };
    getPessoas();
  }, []);

  const listar = () => {
    if (pessoas) {
      return <ListPessoa pessoas={pessoas} />;
    } else {
      return <UnauthorizedAccessAlert title="Pessoas" />;
    }
  };

  return (
    <div className="">
      <PageSubtitle
        title={`Pessoas - ${pessoas?.length || 0}`}
        observation="Digite alguma coisa para aparecer a listagem de pessoas"
        buttons={[
          {
            buttonText: "Cadastrar",
            buttonUrl: "/dashboard/pessoas/novo",
            buttonShow: true,
          },
        ]}
      />

      {loading ? (
        <SkeletonLoading mensagem="Carregando pessoas ..." />
      ) : (
        listar()
      )}
    </div>
  );
}
