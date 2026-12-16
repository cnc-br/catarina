import { AmbrosioBaseUrl } from "@/lib/utils";
import { cookies } from "next/headers";

const url = `${AmbrosioBaseUrl}/etapas`;

export async function GET() {
  const res = await fetch(url);

  const data = await res.json();
  return Response.json(data.data);
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const body = await request.json().catch(() => null);

  if (!body) {
    return Response.json(
      { message: "Corpo da requisição inválido" },
      { status: 400 },
    );
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);

  return Response.json(data ?? { message: res.statusText }, {
    status: res.status,
  });
}
