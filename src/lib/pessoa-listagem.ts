import type { Bispo, Pessoa, Presbitero } from "neocatecumenal";

export type PessoaComCpfListagem = Pessoa & { origem: "PESSOA" };

export type BispoListagem = Bispo & { origem: "BISPO" };

export type PresbiteroListagem = Presbitero & { origem: "PRESBITERO" };

export type PessoaListagem =
  | PessoaComCpfListagem
  | BispoListagem
  | PresbiteroListagem;

export function isPessoaComCpf(
  pessoa: PessoaListagem,
): pessoa is PessoaComCpfListagem {
  return pessoa.origem === "PESSOA";
}

export function isBispo(pessoa: PessoaListagem): pessoa is BispoListagem {
  return pessoa.origem === "BISPO";
}

export function isPresbitero(
  pessoa: PessoaListagem,
): pessoa is PresbiteroListagem {
  return pessoa.origem === "PRESBITERO";
}
