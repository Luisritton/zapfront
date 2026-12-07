// Baixa as fichas de cadastro enviadas pelo site e salva em ./fichas (fora do git).
// Uso: npm run fichas   (precisa de KV_REST_API_URL e KV_REST_API_TOKEN no .env.local)
import { mkdirSync, writeFileSync } from "node:fs";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) {
  console.error("Faltam KV_REST_API_URL / KV_REST_API_TOKEN no .env.local (rode: npx vercel env pull .env.local)");
  process.exit(1);
}

async function cmd(args) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`Erro ${res.status}`);
  return (await res.json()).result;
}

const ids = await cmd(["LRANGE", "intakes", 0, 99]);
mkdirSync("fichas", { recursive: true });
if (!ids.length) console.log("Nenhuma ficha ainda.");
for (const id of ids) {
  const raw = await cmd(["GET", `intake:${id}`]);
  if (!raw) continue;
  const rec = JSON.parse(raw);
  writeFileSync(`fichas/${id}.json`, JSON.stringify(rec, null, 2));
  const c = rec.intake.contact;
  console.log(`• ${rec.intake.company.businessName} — ${c.ownerName} (${c.ownerPhone}) — ${rec.intake.submittedAt.slice(0, 10)}  →  fichas/${id}.json`);
}
