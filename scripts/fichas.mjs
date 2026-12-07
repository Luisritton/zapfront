// Baixa as fichas de cadastro enviadas pelo site e salva em ./fichas (fora do git).
// Uso: npm run fichas   (precisa de ADMIN_KEY no .env.local, a mesma chave cadastrada na Vercel)
import { mkdirSync, writeFileSync } from "node:fs";

const key = process.env.ADMIN_KEY;
const base = process.env.ZAPFRONT_URL || "https://zapfront.vercel.app";
if (!key) {
  console.error("Falta ADMIN_KEY no .env.local (a mesma chave cadastrada na Vercel).");
  process.exit(1);
}

const res = await fetch(`${base}/api/admin/intakes`, { headers: { "x-admin-key": key } });
if (!res.ok) {
  console.error(`Erro ${res.status}: ${(await res.text()).slice(0, 200)}`);
  process.exit(1);
}
const { intakes } = await res.json();
mkdirSync("fichas", { recursive: true });
if (!intakes.length) console.log("Nenhuma ficha ainda.");
for (const rec of intakes) {
  writeFileSync(`fichas/${rec.id}.json`, JSON.stringify(rec, null, 2));
  const c = rec.intake.contact;
  console.log(`• ${rec.intake.company.businessName} — ${c.ownerName} (${c.ownerPhone}) — ${rec.intake.submittedAt.slice(0, 10)}  →  fichas/${rec.id}.json`);
}
