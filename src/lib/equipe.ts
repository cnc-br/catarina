import { Equipe } from "neocatecumenal";

/**
 * Campos que o backend passou a expor em `GET /equipe` e `GET /equipe/:id`
 * e que ainda não estão declarados na lib `neocatecumenal`.
 * Remover quando a lib for atualizada.
 */
export interface EquipeComResponsavel extends Equipe {
  responsavelId?: number;
  numeroEquipeNaComunidade?: number;
}
