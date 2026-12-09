import { proxyToAmbrosio } from "@/lib/ambrosio-proxy";
import { AmbrosioBaseUrl } from "@/lib/utils";

const url = `${AmbrosioBaseUrl}/presbitero`;

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  return proxyToAmbrosio(`${url}/${id}`, { method: "GET" });
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  return proxyToAmbrosio(`${url}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  return proxyToAmbrosio(`${url}/${id}`, { method: "DELETE" });
}
