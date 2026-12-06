import { AmbrosioBaseUrl } from "@/lib/utils";
import { cookies } from "next/headers";

const url = `${AmbrosioBaseUrl}/pessoa-visitante`;

const TIPOS_VISITANTE = ["PADRE", "BISPO"] as const;
type TipoVisitante = (typeof TIPOS_VISITANTE)[number];

function parseIdOpcional(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return undefined;
  }

  return parsed;
}

function badRequest(message: string) {
  return Response.json({ message }, { status: 400 });
}

export async function POST(req: Request) {
  let data: Record<string, unknown>;

  try {
    data = await req.json();
  } catch {
    return badRequest("Payload inválido.");
  }

  const nome = typeof data.nome === "string" ? data.nome.trim() : "";
  const descricao =
    typeof data.descricao === "string" ? data.descricao.trim() : "";
  const tipo = data.tipo as TipoVisitante;

  if (nome.length === 0) {
    return badRequest("O campo 'nome' é obrigatório.");
  }

  if (nome.length > 150) {
    return badRequest("O campo 'nome' deve ter no máximo 150 caracteres.");
  }

  if (descricao.length === 0) {
    return badRequest("O campo 'descricao' é obrigatório.");
  }

  if (descricao.length > 255) {
    return badRequest("O campo 'descricao' deve ter no máximo 255 caracteres.");
  }

  if (!TIPOS_VISITANTE.includes(tipo)) {
    return badRequest("O campo 'tipo' deve ser PADRE ou BISPO.");
  }

  const paroquiaId = parseIdOpcional(data.paroquiaId);
  const dioceseId = parseIdOpcional(data.dioceseId);

  if (paroquiaId === undefined || dioceseId === undefined) {
    return badRequest("Identificador de vínculo inválido.");
  }

  if (tipo === "PADRE") {
    if (paroquiaId === null) {
      return badRequest(
        "O campo 'paroquiaId' é obrigatório para pessoa visitante do tipo PADRE.",
      );
    }

    if (dioceseId !== null) {
      return badRequest(
        "O campo 'dioceseId' não é permitido para pessoa visitante do tipo PADRE.",
      );
    }
  }

  if (tipo === "BISPO") {
    if (dioceseId === null) {
      return badRequest(
        "O campo 'dioceseId' é obrigatório para pessoa visitante do tipo BISPO.",
      );
    }

    if (paroquiaId !== null) {
      return badRequest(
        "O campo 'paroquiaId' não é permitido para pessoa visitante do tipo BISPO.",
      );
    }
  }

  const pessoaVisitante =
    tipo === "PADRE"
      ? { nome, descricao, tipo, paroquiaId }
      : { nome, descricao, tipo, dioceseId };

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(pessoaVisitante),
  });

  const resData = await res.json().catch(() => ({}));

  if (res.status === 201) {
    return Response.json(resData.data ?? resData, {
      status: 201,
    });
  }

  return Response.json(
    {
      message:
        resData.message || "Erro ao cadastrar pessoa sem CPF. Tente novamente.",
    },
    {
      status: res.status,
    },
  );
}