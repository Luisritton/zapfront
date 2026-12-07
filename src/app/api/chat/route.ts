import { demoBusiness } from "@/lib/business";
import { runAgent, type ChatMessage } from "@/lib/agent";
import { rateLimit } from "@/lib/rate-limit";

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
  const taken = Array.isArray(body?.taken) ? body.taken.slice(0, 50) : [];

  const result = await runAgent({
    biz: demoBusiness,
    history: clean,
    channel: "web",
    taken,
    startedFromMissedCall: Boolean(body?.missedCall),
  });
  return Response.json(result);
}
