import type { BusinessConfig } from "./business";
import type { Booking } from "./agent";

type NoticeInput =
  | { type: "booking"; booking: Booking }
  | { type: "handoff"; reason: string; summary: string };

const typeLabel = {
  pt: { standard: "Limpeza padrão", deep: "Limpeza pesada", move: "Mudança (move-in/out)", airbnb: "Airbnb" },
  en: { standard: "Standard cleaning", deep: "Deep cleaning", move: "Move-in/out", airbnb: "Airbnb turnover" },
  es: { standard: "Limpieza estándar", deep: "Limpieza profunda", move: "Mudanza", airbnb: "Airbnb" },
} as const;

const langName = { en: "inglês", es: "espanhol", pt: "português" } as Record<string, string>;

// Aviso para o dono da empresa, no idioma que ele escolheu na ficha.
export function ownerNotice(biz: BusinessConfig, input: NoticeInput): string {
  const lang = biz.ownerLanguage;
  if (input.type === "booking") {
    const b = input.booking;
    const kind = typeLabel[lang][b.cleaningType];
    const extras = b.extras.length ? b.extras.join(", ") : "-";
    const pending = b.status === "pending";
    if (lang === "pt")
      return `${pending ? "⏳ Pedido de agendamento: precisa da sua aprovação" : "✅ Novo agendamento!"}\n${b.customerName} — ${kind}, ${b.bedrooms} quartos / ${b.bathrooms} banheiros\n📅 ${b.date} às ${b.time}\n📍 ${b.address} (${b.zip})\n💵 US$${b.total} · extras: ${extras}\n🗣️ Cliente fala ${langName[b.customerLanguage] ?? b.customerLanguage}${b.notes ? `\n📝 ${b.notes}` : ""}`;
    if (lang === "es")
      return `${pending ? "⏳ Solicitud de reserva: necesita tu aprobación" : "✅ ¡Nueva reserva!"}\n${b.customerName} — ${kind}, ${b.bedrooms} hab / ${b.bathrooms} baños\n📅 ${b.date} ${b.time}\n📍 ${b.address} (${b.zip})\n💵 US$${b.total}${b.notes ? `\n📝 ${b.notes}` : ""}`;
    return `${pending ? "⏳ Booking request: needs your approval" : "✅ New booking!"}\n${b.customerName} — ${kind}, ${b.bedrooms} bed / ${b.bathrooms} bath\n📅 ${b.date} at ${b.time}\n📍 ${b.address} (${b.zip})\n💵 $${b.total}${b.notes ? `\n📝 ${b.notes}` : ""}`;
  }
  if (lang === "pt") return `🙋 Precisa de você: ${input.reason}\n${input.summary}`;
  if (lang === "es") return `🙋 Te necesita: ${input.reason}\n${input.summary}`;
  return `🙋 Needs you: ${input.reason}\n${input.summary}`;
}
