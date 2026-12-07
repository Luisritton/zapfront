// Armazenamento das fichas no Upstash Redis (plano grátis, via Vercel Marketplace).
// Usa a API REST direto, sem dependência extra. Sem as variáveis, o salvamento fica desligado.

function creds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export function storeEnabled() {
  return creds() !== null;
}

async function command(args: (string | number)[]) {
  const c = creds();
  if (!c) throw new Error("Store not configured");
  const res = await fetch(c.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Store error ${res.status}`);
  return (await res.json()).result;
}

export async function saveIntake(id: string, data: unknown) {
  await command(["SET", `intake:${id}`, JSON.stringify(data)]);
  await command(["LPUSH", "intakes", id]);
}
