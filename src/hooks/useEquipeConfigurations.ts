import { useEffect, useState } from "react";
import { CarismaEquipe, Paroquia, TipoEquipe } from "neocatecumenal";

interface UseEquipeConfigurationsReturn {
  tiposDeEquipe: TipoEquipe[];
  carismaEquipe: CarismaEquipe[];
  paroquias: Paroquia[];
  isLoading: boolean;
  error: Error | null;
}

export function useEquipeConfigurations(): UseEquipeConfigurationsReturn {
  const [tiposDeEquipe, setTiposDeEquipe] = useState<TipoEquipe[]>([]);
  const [carismaEquipe, setCarismaEquipe] = useState<CarismaEquipe[]>([]);
  const [paroquias, setParoquias] = useState<Paroquia[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [tiposResponse, carismaResponse, paroquiasResponse] =
          await Promise.all([
            fetch(`/api/ambrosio/configuracoes/tipoEquipe`, {
              credentials: "include",
              cache: "force-cache",
            }),
            fetch(`/api/ambrosio/configuracoes/carismas/equipe`, {
              credentials: "include",
            }),
            fetch(`/api/ambrosio/paroquia`, {
              credentials: "include",
            }),
          ]);

        if (
          !tiposResponse.ok ||
          !carismaResponse.ok ||
          !paroquiasResponse.ok
        ) {
          throw new Error("Falha ao carregar configurações de equipe");
        }

        const [tiposData, carismaData, paroquiasData] = await Promise.all([
          tiposResponse.json(),
          carismaResponse.json(),
          paroquiasResponse.json(),
        ]);

        setTiposDeEquipe(tiposData.data);
        setCarismaEquipe(carismaData.data);
        setParoquias(Array.isArray(paroquiasData.data) ? paroquiasData.data : []);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Erro desconhecido"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return { tiposDeEquipe, carismaEquipe, paroquias, isLoading, error };
}
