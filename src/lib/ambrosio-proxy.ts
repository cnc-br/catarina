import { cookies } from "next/headers";

/**
 * Repassa uma requisição ao Ambrosio preservando o envelope de resposta e o
 * status HTTP. Respostas 204 são devolvidas sem corpo.
 */
export async function proxyToAmbrosio(url: string, init: RequestInit = {}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 204) {
    return new Response(null, { status: 204 });
  }

  const text = await res.text();

  if (!text) {
    return new Response(null, { status: res.status });
  }

  try {
    return Response.json(JSON.parse(text), { status: res.status });
  } catch {
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  }
}
