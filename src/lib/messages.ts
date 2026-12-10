import type { BusinessConfig } from "./business";
import type { Booking } from "./agent";

// Mensagens fixas para o cliente final quando a dona aprova ou recusa.
// Não passam pela IA: são instantâneas e sempre corretas.

type Lang = "en" | "es" | "pt";

function lang(b: Booking): Lang {
  return b.customerLanguage === "es" || b.customerLanguage === "pt" ? b.customerLanguage : "en";
}

function prettyDate(date: string, time: string, l: Lang) {
  const locale = { en: "en-US", es: "es-US", pt: "pt-BR" }[l];
  const d = new Date(`${date}T${time}:00Z`);
  const day = d.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  const hour = d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return { day, hour };
}

export function approvalMessage(biz: BusinessConfig, b: Booking) {
  const l = lang(b);
  const { day, hour } = prettyDate(b.date, b.time, l);
  const first = b.customerName.split(" ")[0];
  if (l === "es")
    return `✅ ¡Confirmado, ${first}! Tu limpieza es el ${day} a las ${hour.replace(/\.$/, "")}. Total: $${b.total}. Te enviaremos un recordatorio el día anterior. ¡Gracias por elegir ${biz.name}!`;
  if (l === "pt")
    return `✅ Confirmado, ${first}! Sua limpeza ficou para ${day} às ${hour}. Total: US$${b.total}. Mandamos um lembrete no dia anterior. Obrigado por escolher a ${biz.name}!`;
  return `✅ You're confirmed, ${first}! Your cleaning is on ${day} at ${hour}. Total: $${b.total}. We'll text you a reminder the day before. Thanks for choosing ${biz.name}!`;
}

export function rejectionMessage(biz: BusinessConfig, b: Booking, alternatives: string[]) {
  const l = lang(b);
  const first = b.customerName.split(" ")[0];
  const alt = alternatives.slice(0, 3).join(" / ");
  if (l === "es")
    return `Hola ${first}, lo sentimos: ese horario ya no está disponible. ¿Te sirve alguno de estos? ${alt}`;
  if (l === "pt")
    return `Oi ${first}, desculpa: esse horário acabou de ser ocupado. Algum destes funciona pra você? ${alt}`;
  return `Hi ${first}, sorry, that time just got taken. Would one of these work instead? ${alt}`;
}
