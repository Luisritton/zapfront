"use client";

import { useSyncExternalStore } from "react";
import { demoBusiness } from "@/lib/business";
import { listAvailableSlots } from "@/lib/scheduling";
import { useUiLanguage } from "./use-ui-language";

export type CalendarEntry = {
  date: string;
  time: string;
  status: "pending" | "confirmed" | "blocked";
  label: string;
};

const STYLE: Record<CalendarEntry["status"] | "free", string> = {
  free: "border-dashed border-slate-200 text-slate-400",
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  confirmed: "border-zap bg-mint text-zap-dark",
  blocked: "border-slate-300 bg-slate-100 text-slate-500 line-through",
};

function to12h(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}${h >= 12 ? "pm" : "am"}`;
}

// Mostra os próximos dias úteis da empresa, com cada horário livre, pendente ou confirmado.
// A data de "hoje" só é lida no navegador (no servidor a agenda aparece vazia por um instante).
const noop = () => () => {};
function useTodayKey(timezone: string) {
  return useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(Date.now()),
    () => null,
  );
}

export default function WeekCalendar({ entries }: { entries: CalendarEntry[] }) {
  const { language, t } = useUiLanguage();
  const biz = demoBusiness;
  const todayKey = useTodayKey(biz.timezone);
  const today = todayKey ? new Date(`${todayKey}T12:00:00Z`) : null;
  const days: string[] = [];
  for (let i = 1; today && days.length < 6 && i < 14; i++) {
    const d = new Date(today.getTime() + i * 86400_000);
    if (biz.hours.days.includes(d.getUTCDay())) days.push(d.toISOString().slice(0, 10));
  }
  const byKey = new Map(entries.map((e) => [`${e.date} ${e.time}`, e]));
  // Horários que já não dá para marcar (antecedência mínima) aparecem como "fechado".
  const bookable = new Set(
    today ? listAvailableSlots(biz, { days: 14 }).map((s) => `${s.date} ${s.time}`) : [],
  );

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-base font-bold">{t.calendarTitle}</h3>
        <div className="flex gap-3 text-xs text-slate-brand">
          <span>🟨 {t.pending}</span>
          <span>🟩 {t.confirmed}</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {days.map((date) => {
          const d = new Date(`${date}T12:00:00Z`);
          return (
            <div key={date}>
              <p className="mb-1 text-center text-xs font-semibold text-slate-600">
                {d.toLocaleDateString(language === "pt" ? "pt-BR" : "en-US", { weekday: "short", timeZone: "UTC" })} {d.getUTCDate()}
              </p>
              <div className="space-y-1.5">
                {biz.hours.slots.map((time) => {
                  const e = byKey.get(`${date} ${time}`);
                  const closed = !e && !bookable.has(`${date} ${time}`);
                  const status = e?.status ?? (closed ? "blocked" : "free");
                  return (
                    <div
                      key={time}
                      className={`rounded-lg border px-1.5 py-1 text-[11px] leading-tight transition-colors ${STYLE[status]}`}
                    >
                      <p className="font-semibold">{to12h(time)}</p>
                      <p className="truncate">{e ? e.label : closed ? t.closed : t.free}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-slate-brand">
        {t.calendarNote}
      </p>
    </div>
  );
}
