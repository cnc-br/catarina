import { proxyToAmbrosio } from "@/lib/ambrosio-proxy";
import { AmbrosioBaseUrl } from "@/lib/utils";

const url = `${AmbrosioBaseUrl}/presbitero`;

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json({ message: "Payload inválido." }, { status: 400 });
  }

  return proxyToAmbrosio(url, {
    method: "POST",
    body: JSON.stringify(body),
  });
}
