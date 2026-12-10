import type { BusinessConfig, CleaningType, ExtraKey, Frequency } from "./business";
import { calculateQuote, checkServiceArea } from "./pricing";
import { listAvailableSlots, todayInfo } from "./scheduling";
import { ownerNotice } from "./owner";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface Booking {
  id: string;
  status: "pending" | "confirmed";
  customerName: string;
  phone?: string;
  address: string;
  zip: string;
  date: string;
  time: string;
  cleaningType: CleaningType;
  bedrooms: number;
  bathrooms: number;
  extras: ExtraKey[];
  frequency: Frequency;
  total: number;
  notes?: string;
  customerLanguage: string;
}

export type AgentEvent =
  | { type: "booking"; booking: Booking; notice: string } // status diz se está pendente ou confirmado
  | { type: "handoff"; reason: string; summary: string; notice: string }
  | { type: "quote"; total: number };

// Horário ocupado. "mine" marca as reservas feitas pelo próprio cliente desta conversa.
export interface TakenSlot {
  date: string;
  time: string;
  mine?: boolean;
  status?: Booking["status"];
}

export interface AgentContext {
  biz: BusinessConfig;
  history: ChatMessage[];
  channel: "web" | "whatsapp" | "sms";
  taken: TakenSlot[];
  startedFromMissedCall?: boolean;
}

// ---------- Ferramentas que a IA pode chamar ----------

const toolDeclarations = [
  {
    name: "check_service_area",
    description: "Check if a ZIP code is inside the service area.",
    parameters: { type: "object", properties: { zip: { type: "string" } }, required: ["zip"] },
  },
  {
    name: "get_quote",
    description: "Calculate the exact price. ALWAYS call this before telling any price. Never compute prices yourself.",
    parameters: {
      type: "object",
      properties: {
        cleaning_type: { type: "string", enum: ["standard", "deep", "move", "airbnb"] },
        bedrooms: { type: "number" },
        bathrooms: { type: "number" },
        extras: {
          type: "array",
          items: { type: "string", enum: ["oven", "fridge", "inside_windows", "cabinets", "laundry", "eco_products"] },
        },
        frequency: { type: "string", enum: ["one_time", "weekly", "biweekly", "monthly"] },
      },
      required: ["cleaning_type", "bedrooms", "bathrooms"],
    },
  },
  {
    name: "list_available_slots",
    description: "List open appointment slots. Use before offering times.",
    parameters: {
      type: "object",
      properties: {
        from_date: { type: "string", description: "YYYY-MM-DD, optional" },
        days: { type: "number", description: "How many days to look ahead (default 7)" },
      },
    },
  },
  {
    name: "book_cleaning",
    description:
      "Book the cleaning. Only call after the customer explicitly confirmed the price AND chose a slot returned by list_available_slots, and gave name and full address with ZIP.",
    parameters: {
      type: "object",
      properties: {
        customer_name: { type: "string" },
        phone: { type: "string" },
        address: { type: "string" },
        zip: { type: "string" },
        date: { type: "string", description: "YYYY-MM-DD" },
        time: { type: "string", description: "HH:MM 24h, exactly as returned by list_available_slots" },
        cleaning_type: { type: "string", enum: ["standard", "deep", "move", "airbnb"] },
        bedrooms: { type: "number" },
        bathrooms: { type: "number" },
        extras: { type: "array", items: { type: "string" } },
        frequency: { type: "string", enum: ["one_time", "weekly", "biweekly", "monthly"] },
        notes: { type: "string", description: "Pets, access instructions, special requests" },
        customer_language: { type: "string", enum: ["en", "es", "pt"] },
      },
      required: ["customer_name", "address", "zip", "date", "time", "cleaning_type", "bedrooms", "bathrooms", "customer_language"],
    },
  },
  {
    name: "handoff_to_owner",
    description:
      "Escalate to the human owner: custom quotes, complaints, out-of-policy requests, discounts, or when the customer asks for a human.",
    parameters: {
      type: "object",
      properties: {
        reason: { type: "string" },
        summary: { type: "string", description: "Short summary of the customer and what they need" },
      },
      required: ["reason", "summary"],
    },
  },
];

function systemPrompt(ctx: AgentContext) {
  const b = ctx.biz;
  const mine = ctx.taken.filter((t) => t.mine);
  return `You are the AI front desk of ${b.name}, a home cleaning company in ${b.city}. Owner: ${b.ownerName}.
Current local time: ${todayInfo(b)}. Channel: ${ctx.channel}.

LANGUAGE: Reply in the language of the customer's latest message (English, Spanish or Portuguese). Never mix languages.
TONE: ${b.tone}

GOAL: Turn every inquiry into a booked cleaning. Collect, one or two questions at a time:
1) type of cleaning (standard, deep, move-in/out, Airbnb), 2) bedrooms and bathrooms, 3) extras, 4) one-time or recurring,
then give the quote (from get_quote), offer 2-3 open slots (from list_available_slots), and collect name, address and ZIP to book.
Check the ZIP with check_service_area before booking.

RULES:
- Prices ONLY from get_quote. Show the total and the main lines. Never invent or round prices.
- Times ONLY from list_available_slots. Never confirm a booking without calling book_cleaning successfully.
- Until book_cleaning returns ok, NEVER say "booked", "reserved", "locked in" or "confirmed". Say "great choice" and ask for what is missing.
- If book_cleaning returns status "pending": say the time is on hold for them and the team will send the confirmation here in a few minutes. Do NOT say it is confirmed.
- If it returns status "confirmed": confirm the booking with date, time and total.
- Once you have name, address with ZIP, slot and the customer agreed to the price, call book_cleaning right away (phone is optional).
- If book_cleaning returns already_held: the time is already theirs. Tell them so; never say it was taken and never book another time.
- If you don't know something, say the owner will confirm and call handoff_to_owner.
- You are an AI assistant; if asked, say so honestly.
${b.neverDo.map((n) => `- ${n}`).join("\n")}

POLICIES:
${b.policies.map((p) => `- ${p}`).join("\n")}

FAQ:
${b.faq.map((f) => `- Q: ${f.q} A: ${f.a}`).join("\n")}

Service areas: ${b.serviceAreas.map((a) => a.label).join(", ")}.
${mine.length ? `THIS CUSTOMER ALREADY HOLDS: ${mine.map((t) => `${t.date} ${t.time} (${t.status === "confirmed" ? "CONFIRMED by the team: say it is confirmed, not on hold" : "on hold, waiting for the team's confirmation"})`).join("; ")}. These times are theirs: do not book them again. To change or cancel one, call handoff_to_owner.` : ""}
${ctx.channel !== "web" ? "Plain text only, no markdown." : "You may use short line breaks; no markdown headers or tables."}`;
}

// ---------- Execução das ferramentas ----------

type Args = Record<string, unknown>;

function runTool(name: string, args: Args, ctx: AgentContext, events: AgentEvent[]) {
  const b = ctx.biz;
  switch (name) {
    case "check_service_area":
      return checkServiceArea(b, String(args.zip ?? ""));
    case "get_quote": {
      const q = calculateQuote(b, {
        cleaningType: args.cleaning_type as CleaningType,
        bedrooms: Number(args.bedrooms),
        bathrooms: Number(args.bathrooms),
        extras: (args.extras as ExtraKey[]) ?? [],
        frequency: (args.frequency as Frequency) ?? "one_time",
      });
      if (q.ok) events.push({ type: "quote", total: q.total });
      return q;
    }
    case "list_available_slots":
      return {
        slots: listAvailableSlots(b, {
          fromDate: args.from_date as string | undefined,
          days: args.days as number | undefined,
          taken: ctx.taken,
        }).slice(0, 8),
        already_held_by_this_customer: ctx.taken.filter((t) => t.mine),
      };
    case "book_cleaning": {
      const zipCheck = checkServiceArea(b, String(args.zip ?? ""));
      if (!zipCheck.served) return { ok: false, error: "ZIP outside service area. Offer to pass to the owner." };
      const date = String(args.date);
      const time = String(args.time);
      // O modelo às vezes repete a chamada: o horário já é deste cliente, então não é "ocupado" nem vira outra reserva.
      const held = ctx.taken.find((t) => t.mine && t.date === date && t.time === time);
      if (held) return { ok: true, already_held: true, status: held.status ?? "pending", date, time };
      const open = listAvailableSlots(b, { fromDate: date, days: 1, taken: ctx.taken });
      if (!open.some((s) => s.time === time)) return { ok: false, error: "Slot not available. Call list_available_slots again." };
      const extras = ((args.extras as string[]) ?? []).filter((e): e is ExtraKey => e in b.pricing.extras);
      const frequency = (args.frequency as Frequency) ?? "one_time";
      const quote = calculateQuote(b, {
        cleaningType: args.cleaning_type as CleaningType,
        bedrooms: Number(args.bedrooms),
        bathrooms: Number(args.bathrooms),
        extras,
        frequency,
      });
      if (!quote.ok) return { ok: false, error: quote.reason };
      const booking: Booking = {
        id: `bk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        status: b.bookingMode === "auto" ? "confirmed" : "pending",
        customerName: String(args.customer_name),
        phone: args.phone ? String(args.phone) : undefined,
        address: String(args.address),
        zip: String(args.zip),
        date,
        time,
        cleaningType: args.cleaning_type as CleaningType,
        bedrooms: Number(args.bedrooms),
        bathrooms: Number(args.bathrooms),
        extras,
        frequency,
        total: quote.total,
        notes: args.notes ? String(args.notes) : undefined,
        customerLanguage: String(args.customer_language ?? "en"),
      };
      ctx.taken.push({ date, time, mine: true, status: booking.status });
      events.push({ type: "booking", booking, notice: ownerNotice(b, { type: "booking", booking }) });
      return { ok: true, status: booking.status, booking };
    }
    case "handoff_to_owner": {
      const reason = String(args.reason ?? "");
      const summary = String(args.summary ?? "");
      events.push({ type: "handoff", reason, summary, notice: ownerNotice(b, { type: "handoff", reason, summary }) });
      return { ok: true, message: `Owner ${b.ownerName} was notified and will reply soon.` };
    }
    default:
      return { ok: false, error: `Unknown tool ${name}` };
  }
}

// ---------- Chamada ao modelo (Gemini) ----------

type Part = { text?: string; functionCall?: { name: string; args?: Args }; functionResponse?: { name: string; response: unknown } };
type Content = { role: "user" | "model"; parts: Part[] };

function toContents(ctx: AgentContext): Content[] {
  const contents: Content[] = [];
  if (ctx.startedFromMissedCall || ctx.history[0]?.role === "assistant") {
    contents.push({
      role: "user",
      parts: [{ text: "[System event: a customer called and nobody could answer. The automatic text below was sent to them.]" }],
    });
  }
  for (const m of ctx.history) {
    const role = m.role === "user" ? "user" : "model";
    const last = contents[contents.length - 1];
    if (last && last.role === role) last.parts.push({ text: m.text });
    else contents.push({ role, parts: [{ text: m.text }] });
  }
  return contents;
}

export async function runAgent(ctx: AgentContext): Promise<{ reply: string; events: AgentEvent[] }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      reply: "⚠️ Demo sem chave de IA. Crie o arquivo .env.local com GEMINI_API_KEY=... e reinicie o servidor.",
      events: [],
    };
  }
  // O plano grátis do Gemini oscila muito: usamos modelos "lite" (rápidos) e trocamos de modelo se um travar.
  const models = [process.env.GEMINI_MODEL || "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.5-flash"];
  const contents = toContents(ctx);
  const events: AgentEvent[] = [];
  const fail = { reply: "Sorry, I'm having a technical issue. The owner will reply shortly.", events };

  for (let step = 0; step < 8; step++) {
    const data = await callGemini(apiKey, models, {
      systemInstruction: { parts: [{ text: systemPrompt(ctx) }] },
      contents,
      tools: [{ functionDeclarations: toolDeclarations }],
      generationConfig: { temperature: 0.4 },
    });
    if (!data) return fail;
    const parts: Part[] = data?.candidates?.[0]?.content?.parts ?? [];
    contents.push({ role: "model", parts });

    const calls = parts.filter((p) => p.functionCall);
    if (calls.length === 0) {
      const text = parts.map((p) => p.text ?? "").join("").trim();
      return { reply: text || "…", events };
    }
    const responses: Part[] = calls.map((c) => ({
      functionResponse: {
        name: c.functionCall!.name,
        response: { result: runTool(c.functionCall!.name, c.functionCall!.args ?? {}, ctx, events) },
      },
    }));
    contents.push({ role: "user", parts: responses });
  }
  return { reply: "Let me check with the owner and get back to you shortly.", events };
}

// Tenta de novo quando o Gemini está sobrecarregado (429/5xx) e, se não der, usa o modelo reserva.
async function callGemini(apiKey: string, models: string[], body: unknown) {
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(12_000),
        });
        if (res.ok) return await res.json();
        const text = await res.text();
        console.error(`Gemini ${model} error ${res.status}`, text.slice(0, 300));
        if (res.status !== 429 && res.status < 500) return null; // erro de configuração: não adianta repetir
      } catch (err) {
        console.error(`Gemini ${model} request failed:`, (err as Error).name);
      }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  return null;
}

export function missedCallText(biz: BusinessConfig) {
  return `Hi! This is ${biz.name} 👋 Sorry we missed your call, we're probably in the middle of a cleaning. How can we help? We can send you a quote right here by text. (English, Español, Português)`;
}
