import type { BusinessConfig } from "./business";

export interface Slot {
  date: string; // YYYY-MM-DD (horário local da empresa)
  time: string; // HH:MM
  label: string; // ex.: "Tue, Jan 6 at 8:30 AM"
}

function localParts(d: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short",
  });
  const parts = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
  return parts as Record<string, string>;
}

function to12h(time: string) {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

// Gera horários livres nos próximos dias. Na demo, os horários já reservados vêm do navegador.
export function listAvailableSlots(
  biz: BusinessConfig,
  opts: { fromDate?: string; days?: number; taken?: { date: string; time: string }[]; now?: Date } = {},
): Slot[] {
  const now = opts.now ?? new Date();
  const days = Math.min(opts.days ?? 7, 21);
  const taken = new Set((opts.taken ?? []).map((t) => `${t.date} ${t.time}`));
  const nowLocal = localParts(now, biz.timezone);
  const nowKey = `${nowLocal.year}-${nowLocal.month}-${nowLocal.day} ${nowLocal.hour}:${nowLocal.minute}`;
  const minNotice = new Date(now.getTime() + biz.minNoticeHours * 3600_000);
  const minLocal = localParts(minNotice, biz.timezone);
  const minKey = `${minLocal.year}-${minLocal.month}-${minLocal.day} ${minLocal.hour}:${minLocal.minute}`;

  const start = opts.fromDate ? new Date(`${opts.fromDate}T12:00:00Z`) : new Date(`${nowKey.slice(0, 10)}T12:00:00Z`);
  const slots: Slot[] = [];
  for (let i = 0; i < 21 && slots.length < 40; i++) {
    const day = new Date(start.getTime() + i * 86400_000);
    const date = day.toISOString().slice(0, 10);
    if (i >= days) break;
    if (!biz.hours.days.includes(day.getUTCDay())) continue;
    for (const time of biz.hours.slots) {
      const key = `${date} ${time}`;
      if (key < minKey || taken.has(key)) continue;
      const label = `${day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })} at ${to12h(time)}`;
      slots.push({ date, time, label });
    }
  }
  return slots;
}

export function todayInfo(biz: BusinessConfig, now = new Date()) {
  const p = localParts(now, biz.timezone);
  return `${p.weekday} ${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute} (${biz.timezone})`;
}
