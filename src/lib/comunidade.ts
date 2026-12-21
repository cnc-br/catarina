import { Comunidade, Equipe } from "neocatecumenal";

/**
 * A lib `neocatecumenal` declara `Comunidade.equipeQueLevaComunidade` como
 * `Equipe` não nulo, mas a API responde `null` quando a comunidade não tem
 * equipe definida. Este tipo reflete o contrato real da API.
 */
export type ComunidadeComEquipe = Omit<
  Comunidade,
  "equipeQueLevaComunidade"
> & {
  equipeQueLevaComunidade?: Equipe | null;
};

/**
 * Payload aceito pelos proxies de criação/edição de comunidade.
 * `equipeId` omitido preserva a equipe atual; `null` limpa a equipe.
 */
export type ComunidadePayload = {
  numeroDaComunidade: number;
  quantidadeMembros: number;
  observacao?: string;
  paroquiaId?: number;
  equipeId?: number | null;
};
