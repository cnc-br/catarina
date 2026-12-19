import { AmbrosioBaseUrl } from "@/lib/utils";
import { cookies } from "next/headers";

const url = `${AmbrosioBaseUrl}/equipe`;

export async function GET(req: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const { searchParams } = new URL(req.url);
  const upstreamUrl = new URL(url);
  const paroquiaId = searchParams.get("paroquiaId");
  const tipoEquipeId = searchParams.get("tipoEquipeId");

  if (paroquiaId) {
    upstreamUrl.searchParams.set("paroquiaId", paroquiaId);
  }

  if (tipoEquipeId) {
    upstreamUrl.searchParams.set("tipoEquipeId", tipoEquipeId);
  }

  const res = await fetch(upstreamUrl.toString(), {
    cache: "no-cache",
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();
  return Response.json(data);
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const reqBody = await request.json();

  const equipe = {
    observacao: reqBody.observacao,
    tipoEquipeId: parseInt(reqBody.tipoEquipe),
    responsavelId: reqBody.responsavelId,
    numeroEquipeNaComunidade: reqBody.numeroEquipeNaComunidade,
    pessoas: reqBody.pessoasComCarismaEquipeId.map((id: number) => ({ id })),
    paroquias: reqBody.paroquias,
  };

  const res = await fetch(url, {
    cache: "no-cache",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(equipe),
  });

  if (!res.ok) {
    return Response.json(
      { message: `Erro ao criar equipe. Erro ${await res.text()}` },
      { status: res.status }
    );
  }

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
