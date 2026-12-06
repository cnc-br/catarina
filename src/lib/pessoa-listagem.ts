import type { Pessoa, PessoaVisitante } from "neocatecumenal";

export type PessoaComCpfListagem = Pessoa & { origem: "PESSOA" };

export type PessoaVisitanteListagem = PessoaVisitante & {
  origem: "PESSOA_VISITANTE";
};

export type PessoaListagem = PessoaComCpfListagem | PessoaVisitanteListagem;

export function isPessoaVisitante(
  pessoa: PessoaListagem,
): pessoa is PessoaVisitanteListagem {
  return pessoa.origem === "PESSOA_VISITANTE";
}