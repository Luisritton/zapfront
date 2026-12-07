import { timingSafeEqual } from "node:crypto";
import { rateLimit } from "@/lib/rate-limit";
import { listIntakes, storeEnabled } from "@/lib/store";

// Lista as fichas recebidas. Protegido pela chave ADMIN_KEY (definida na Vercel).
function authorized(request: Request) {
  const expected = process.env.ADMIN_KEY;
  const given = request.headers.get("x-admin-key") ?? "";
  if (!expected || expected.length < 16) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`admin:${ip}`, 20)) return Response.json({ error: "Too many requests" }, { status: 429 });
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!storeEnabled()) return Response.json({ error: "Store not configured" }, { status: 503 });
  return Response.json({ intakes: await listIntakes() }, { headers: { "Cache-Control": "no-store" } });
}
