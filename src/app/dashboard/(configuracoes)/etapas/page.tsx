"use client";

import PageSubtitle from "@/components/custom/dashboard/page-subtitle";
import { EtapaDialog } from "@/components/custom/dashboard/etapas/EtapaDialog";
import { rotuloParteEtapa } from "@/components/custom/dashboard/etapas/etapa-form-schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Pencil, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SkeletonLoading } from "@/components/custom/ui/SkeletonLoading";
import { Etapa, ParteEtapaEnum } from "neocatecumenal";

export default function EtapasPage() {
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [etapaEmEdicao, setEtapaEmEdicao] = useState<Etapa | null>(null);
  const [dialogAberto, setDialogAberto] = useState(false);

  useEffect(() => {
    let ativo = true;

    const carregarEtapas = async () => {
      try {
        const res = await fetch("/api/ambrosio/configuracoes/etapas", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Nao foi possivel carregar as etapas.");
        }

        const payload = await res.json();
        const lista = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

        const etapasNormalizadas = lista
          .map((item: Partial<Etapa>) => ({
            id: Number(item.id),
            descricao: String(item.descricao ?? ""),
            parteEtapa: item.parteEtapa as ParteEtapaEnum,
          }))
          .filter((item: Etapa) => Number.isFinite(item.id) && item.descricao)
          .sort((a: Etapa, b: Etapa) => a.id - b.id);

        if (ativo) {
          setEtapas(etapasNormalizadas);
          setErro("");
        }
      } catch (error) {
        console.error(error);
        if (ativo) {
          setErro("Nao foi possivel carregar as etapas.");
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    };

    carregarEtapas();

    return () => {
      ativo = false;
    };
  }, [refreshKey]);

  const totalEtapas = useMemo(() => etapas.length, [etapas]);

  const abrirCadastro = () => {
    setEtapaEmEdicao(null);
    setDialogAberto(true);
  };

  const abrirEdicao = (etapa: Etapa) => {
    setEtapaEmEdicao(etapa);
    setDialogAberto(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogAberto(open);
    if (!open) {
      setEtapaEmEdicao(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageSubtitle
        title="Etapas do Catecumenato"
        subTitle="Lista completa das etapas do Catecumenato"
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Etapas de Formação
          </CardTitle>
          <Button type="button" size="sm" onClick={abrirCadastro}>
            <Plus />
            Nova etapa
          </Button>
        </CardHeader>
        <CardContent>
          {loading && (
            <SkeletonLoading mensagem="Carregando etapas do Caminho ..." />
          )}

          {!loading && erro && (
            <div className="text-sm text-destructive">{erro}</div>
          )}

          {!loading && !erro && (
            <div className="space-y-3">
              {etapas.map((etapa) => {
                const parteLabel = rotuloParteEtapa(etapa.parteEtapa);

                return (
                  <div
                    key={etapa.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <Badge variant="outline" className="min-w-8 justify-center">
                        {etapa.id}
                      </Badge>
                      <p className="text-base font-semibold leading-tight md:text-lg">
                        {etapa.descricao}
                      </p>
                      <Badge variant="secondary">
                        {parteLabel ?? "Parte não informada"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => abrirEdicao(etapa)}
                        aria-label={`Editar ${etapa.descricao}`}
                      >
                        <Pencil />
                      </Button>
                    </div>
                  </div>
                );
              })}

              {etapas.length === 0 && (
                <div className="text-sm text-muted-foreground">
                  Nenhuma etapa encontrada.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        Total de {totalEtapas} etapas de formação
      </div>

      <EtapaDialog
        etapa={etapaEmEdicao}
        open={dialogAberto}
        onOpenChange={handleDialogOpenChange}
        onSuccess={() => setRefreshKey((key) => key + 1)}
      />
    </div>
  );
}
