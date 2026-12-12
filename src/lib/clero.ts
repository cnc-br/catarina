import {
  Diocese,
  FuncaoParoquialPresbiteroEnum,
  Paroquia,
  TipoTelefoneEnum,
  TituloEclesialBispoEnum,
} from "neocatecumenal";

export const tituloEclesialLabel: Record<TituloEclesialBispoEnum, string> = {
  [TituloEclesialBispoEnum.CARDEAL]: "Cardeal",
  [TituloEclesialBispoEnum.BISPO]: "Bispo",
};

export const funcaoParoquialLabel: Record<
  FuncaoParoquialPresbiteroEnum,
  string
> = {
  [FuncaoParoquialPresbiteroEnum.PAROCO]: "Pároco",
  [FuncaoParoquialPresbiteroEnum.DIACONO]: "Diácono",
  [FuncaoParoquialPresbiteroEnum.VIGARIO]: "Vigário",
};

export const tipoTelefoneLabel: Record<TipoTelefoneEnum, string> = {
  [TipoTelefoneEnum.WHATSAPP]: "WhatsApp",
  [TipoTelefoneEnum.CELULAR]: "Celular",
  [TipoTelefoneEnum.RESIDENCIAL]: "Residencial",
};

export const tituloEclesialOptions = Object.values(TituloEclesialBispoEnum).map(
  (value) => ({ value, label: tituloEclesialLabel[value] }),
);

export const funcaoParoquialOptions = Object.values(
  FuncaoParoquialPresbiteroEnum,
).map((value) => ({ value, label: funcaoParoquialLabel[value] }));

export const tipoTelefoneOptions = Object.values(TipoTelefoneEnum).map(
  (value) => ({ value, label: tipoTelefoneLabel[value] }),
);

export function getCidadeLabel(endereco?: {
  cidade?: { nome?: string; estado?: { sigla?: string } };
}) {
  const cidade = endereco?.cidade;
  if (!cidade?.nome) {
    return "";
  }

  return `${cidade.nome}${cidade.estado?.sigla ? `/${cidade.estado.sigla}` : ""}`;
}

export function getDioceseLabel(diocese: Diocese) {
  const cidade = getCidadeLabel(diocese.endereco);

  return cidade ? `${diocese.descricao} - ${cidade}` : diocese.descricao;
}

export function getParoquiaLabel(paroquia: Paroquia) {
  const cidade = getCidadeLabel(paroquia.endereco);
  const diocese = paroquia.diocese?.descricao;

  return [paroquia.descricao, diocese, cidade].filter(Boolean).join(" - ");
}

export function extrairMensagem(data: unknown) {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;

    if (Array.isArray(message)) {
      return message.join(" ");
    }

    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }

  return null;
}

export function formatarData(value?: Date | string | null) {
  if (!value) {
    return "Não informado";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Não informado";
  }

  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(date);
}
