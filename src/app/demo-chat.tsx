"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Booking } from "@/lib/agent";
import { demoBusiness } from "@/lib/business";
import { approvalMessage, rejectionMessage } from "@/lib/messages";
import { listAvailableSlots } from "@/lib/scheduling";
import WeekCalendar, { type CalendarEntry } from "./week-calendar";

type Msg = { role: "user" | "assistant"; text: string };
type Notice = { id: number; text: string; at: string; bookingId?: string };
type Entry = CalendarEntry & { booking?: Booking };

const MISSED_CALL_TEXT =
  "Hi! This is Palmetto Shine Cleaning 👋 Sorry we missed your call, we're probably in the middle of a cleaning. How can we help? We can send you a quote right here by text. (English, Español, Português)";

const QUICK = [
  { flag: "🇺🇸", text: "Hi! How much for a deep cleaning, 3 bed 2 bath?" },
  { flag: "🇪🇸", text: "Hola, ¿cuánto cuesta una limpieza de mudanza? Son 2 cuartos y 1 baño." },
  { flag: "🇧🇷", text: "Oi! Vocês fazem limpeza semanal? Casa de 4 quartos e 3 banheiros." },
];

function nowTime() {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export default function DemoChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [missedCall, setMissedCall] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const taken = useMemo(() => entries.map((e) => ({ date: e.date, time: e.time, mine: Boolean(e.booking), status: e.booking?.status })), [entries]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Rola só a conversa, sem mexer na página inteira.
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  function pushNotice(text: string, bookingId?: string) {
    setNotices((n) => [{ id: Date.now() + Math.random(), text, at: nowTime(), bookingId }, ...n]);
  }

  function approve(id: string) {
    const entry = entries.find((e) => e.booking?.id === id);
    if (!entry?.booking) return;
    const booking = { ...entry.booking, status: "confirmed" as const };
    setEntries((all) => all.map((e) => (e.booking?.id === id ? { ...e, status: "confirmed", booking } : e)));
    setMessages((m) => [...m, { role: "assistant", text: approvalMessage(demoBusiness, booking) }]);
    pushNotice(`👍 Você aprovou: ${booking.customerName}, ${booking.date} às ${booking.time}. O cliente já recebeu a confirmação.`);
  }

  function reject(id: string) {
    const entry = entries.find((e) => e.booking?.id === id);
    if (!entry?.booking) return;
    const booking = entry.booking;
    // A dona recusou: o horário fica bloqueado e a IA oferece outros.
    const blocked: Entry = { date: booking.date, time: booking.time, status: "blocked", label: "Bloqueado" };
    const nextEntries = [...entries.filter((e) => e.booking?.id !== id), blocked];
    setEntries(nextEntries);
    const alternatives = listAvailableSlots(demoBusiness, {
      days: 10,
      taken: nextEntries.map((e) => ({ date: e.date, time: e.time })),
    }).map((sl) => sl.label);
    setMessages((m) => [...m, { role: "assistant", text: rejectionMessage(demoBusiness, booking, alternatives) }]);
    pushNotice(`🚫 Você recusou o horário de ${booking.customerName}. A IA já ofereceu outras opções.`);
  }

  function simulateMissedCall() {
    reset();
    setMissedCall(true);
    pushNotice("📞 Ligação perdida de (407) 555-0142\nA ZapFront já mandou SMS para o cliente.");
    setMessages([{ role: "assistant", text: MISSED_CALL_TEXT }]);
  }

  function reset() {
    setMessages([]);
    setNotices([]);
    setEntries([]);
    setMissedCall(false);
    setInput("");
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const next: Msg[] = [...messages, { role: "user", text: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, taken, missedCall }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", text: data.reply ?? "…" }]);
      for (const ev of data.events ?? []) {
        if (ev.type === "booking") {
          const b = ev.booking as Booking;
          setEntries((all) => [...all, { date: b.date, time: b.time, status: b.status, label: b.customerName, booking: b }]);
          pushNotice(ev.notice, b.status === "pending" ? b.id : undefined);
        }
        if (ev.type === "handoff") pushNotice(ev.notice);
      }
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start">
      {/* Celular do cliente */}
      <div className="mx-auto w-full max-w-[420px]">
        <p className="mb-2 text-sm font-medium text-slate-brand">📱 Celular do cliente</p>
        <div className="overflow-hidden rounded-[2rem] border-8 border-navy bg-white shadow-xl">
          <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zap font-display font-bold">PS</div>
            <div className="leading-tight">
              <p className="font-semibold">Palmetto Shine Cleaning</p>
              <p className="text-xs text-white/70">{loading ? "digitando…" : "responde em segundos"}</p>
            </div>
          </div>

          <div ref={scrollRef} className="h-[480px] space-y-2 overflow-y-auto bg-[#efeae2] p-3">
            {messages.length === 0 && (
              <div className="space-y-2 pt-6 text-center text-sm text-slate-brand">
                <p>Escreva como se fosse um cliente, em qualquer idioma.</p>
                <p>Ou simule uma ligação perdida 👇</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[15px] shadow-sm ${
                    m.role === "user" ? "rounded-br-sm bg-[#d9fdd3]" : "rounded-bl-sm bg-white"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-slate-brand shadow-sm">•••</div>
              </div>
            )}
          </div>

          <form
            className="flex gap-2 border-t bg-white p-2"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message…"
              className="flex-1 rounded-full border border-slate-200 px-4 py-2 outline-none focus:border-zap"
            />
            <button
              disabled={loading || !input.trim()}
              className="rounded-full bg-zap px-4 font-semibold text-white disabled:opacity-40"
            >
              ➤
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={simulateMissedCall} className="rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white">
            📞 Simular ligação perdida
          </button>
          <button onClick={reset} className="rounded-full border border-slate-300 px-4 py-2 text-sm">
            ↺ Reiniciar
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {QUICK.map((q) => (
            <button
              key={q.text}
              onClick={() => send(q.text)}
              disabled={loading}
              className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-zap disabled:opacity-50"
            >
              {q.flag} {q.text}
            </button>
          ))}
        </div>
      </div>

      {/* Celular do dono */}
      <div>
        <p className="mb-2 text-sm font-medium text-slate-brand">🔔 Celular da dona (Carla) — avisos em português</p>
        <div className="min-h-[200px] space-y-3 rounded-2xl bg-navy p-4">
          {notices.length === 0 && (
            <p className="py-10 text-center text-sm text-white/60">
              Quando a IA agendar uma limpeza ou precisar de você, o aviso aparece aqui.
            </p>
          )}
          {notices.map((n) => (
            <div key={n.id} className="rounded-xl bg-white p-3 shadow">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-brand">
                <span className="font-semibold text-zap-dark">ZapFront</span>
                <span>{n.at}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm">{n.text}</p>
              {n.bookingId && entries.some((e) => e.booking?.id === n.bookingId && e.status === "pending") && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => approve(n.bookingId!)}
                    className="flex-1 rounded-lg bg-zap py-2 text-sm font-semibold text-white hover:bg-zap-dark"
                  >
                    ✅ Aprovar
                  </button>
                  <button
                    onClick={() => reject(n.bookingId!)}
                    className="flex-1 rounded-lg border border-slate-300 py-2 text-sm font-semibold hover:bg-slate-50"
                  >
                    ❌ Recusar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6">
          <WeekCalendar entries={entries} />
        </div>

        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold">O que você está vendo</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
            <li>⚡ Responde em segundos, 24h por dia, até de madrugada</li>
            <li>🌎 Fala inglês, espanhol e português, conforme o cliente</li>
            <li>💵 Passa orçamento exato pela tabela de preços da empresa</li>
            <li>📅 Segura o horário e a dona aprova com um toque (ou deixa no automático)</li>
            <li>🙋 Passa para a dona o que foge das regras (desconto, reclamação, casa grande)</li>
            <li>⭐ Depois da limpeza, pede avaliação no Google</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
