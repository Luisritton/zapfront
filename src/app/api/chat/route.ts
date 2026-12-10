import { demoBusiness } from "@/lib/business";
import { runAgent, type ChatMessage, type TakenSlot } from "@/lib/agent";
import { rateLimit } from "@/lib/rate-limit";

// Vem do navegador e entra no prompt: só aceita data, hora e status em formato conhecido.
function parseTaken(value: unknown): TakenSlot[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 50).flatMap((t) =>
    typeof t?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && typeof t?.time === "string" && /^\d{2}:\d{2}$/.test(t.time)
      ? [{ date: t.date, time: t.time, mine: t.mine === true, status: t.status === "confirmed" ? "confirmed" : "pending" } as TakenSlot]
      : [],
  );
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(ip)) {
    return Response.json({
      reply: "Demo limit reached for now. Please try again in a few minutes. 🙏",
      events: [],
    });
  }
  const body = await request.json().catch(() => null);
  const history = Array.isArray(body?.messages) ? (body.messages as ChatMessage[]) : null;
  if (!history || history.length === 0 || history.length > 60) {
    return Response.json({ error: "Invalid messages" }, { status: 400 });
  }
  const clean = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.text === "string")
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
  const taken = parseTaken(body?.taken);

  const result = await runAgent({
    biz: demoBusiness,
    history: clean,
    channel: "web",
    taken,
    startedFromMissedCall: Boolean(body?.missedCall),
  });
  return Response.json(result);
}
