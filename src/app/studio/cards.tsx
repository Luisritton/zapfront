"use client";

import { toPng } from "html-to-image";
import { useRef, useState, type ReactNode } from "react";

// Estúdio de artes do Instagram: cada card é desenhado no tamanho real (px) e baixado como PNG.

const W = 1080;

function Card({ name, h = 1350, children }: { name: string; h?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const scale = 0.28;
  async function download() {
    if (!ref.current) return;
    setBusy(true);
    try {
      const url = await toPng(ref.current, { width: W, height: h, pixelRatio: 1, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = `zapfront-${name}.png`;
      a.click();
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <div style={{ width: W * scale, height: h * scale }} className="overflow-hidden rounded-lg shadow">
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <div ref={ref} style={{ width: W, height: h }} className="relative overflow-hidden">
            {children}
          </div>
        </div>
      </div>
      <button onClick={download} disabled={busy} className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white disabled:opacity-50">
        {busy ? "Gerando…" : `⬇ ${name}.png`}
      </button>
    </div>
  );
}

// ---------- peças reutilizáveis ----------

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light ? "/brand/perfil.svg" : "/brand/icone.svg"} alt="" width={64} height={64} className={light ? "rounded-xl" : ""} />
      <span className={`font-display text-[44px] font-bold tracking-tight ${light ? "text-white" : "text-navy"}`}>ZapFront</span>
    </div>
  );
}

function Frame({ bg = "light", children, footer = true, page }: { bg?: "light" | "navy" | "green"; children: ReactNode; footer?: boolean; page?: string }) {
  const styles = { light: "bg-offwhite text-navy", navy: "bg-navy text-white", green: "bg-zap text-white" }[bg];
  return (
    <div className={`flex h-full w-full flex-col px-[90px] py-[80px] ${styles}`}>
      <div className="flex items-center justify-between">
        <Logo light={bg !== "light"} />
        {page && <span className="font-display text-[34px] font-semibold opacity-60">{page}</span>}
      </div>
      <div className="flex flex-1 flex-col justify-center">{children}</div>
      {footer && (
        <p className={`font-display text-[32px] font-semibold ${bg === "light" ? "text-slate-brand" : "text-white/70"}`}>
          zapfront.vercel.app
        </p>
      )}
    </div>
  );
}

function Bubble({ side, children, time }: { side: "in" | "out"; children: ReactNode; time?: string }) {
  return (
    <div className={`flex ${side === "out" ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[760px] rounded-[36px] px-10 py-7 text-[38px] leading-snug shadow ${
          side === "out" ? "rounded-br-lg bg-[#d9fdd3] text-navy" : "rounded-bl-lg bg-white text-navy"
        }`}
      >
        {children}
        {time && <p className="mt-2 text-right text-[26px] text-slate-500">{time}</p>}
      </div>
    </div>
  );
}

const H = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`font-display text-[92px] font-bold leading-[1.05] tracking-tight ${className}`}>{children}</h2>
);
const P = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`mt-10 text-[44px] leading-snug ${className}`}>{children}</p>
);
const Lang = ({ c }: { c: string }) => (
  <span className="mr-3 inline-block rounded-lg bg-navy px-3 py-1 align-middle font-display text-[26px] font-bold text-white">{c}</span>
);
const Hl = ({ children }: { children: ReactNode }) => <span className="text-zap">{children}</span>;

// ---------- seções ----------

export function ProfileAndHighlights() {
  const highlights = [
    { e: "⚡", t: "Demo", f: "demo" },
    { e: "🤖", t: "Como funciona", f: "como-funciona" },
    { e: "💬", t: "Dúvidas", f: "duvidas" },
    { e: "👋", t: "Sobre", f: "sobre" },
  ];
  return (
    <>
      <Card name="foto-de-perfil" h={1080}>
        <div className="flex h-full w-full items-center justify-center bg-zap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/perfil.svg" alt="" width={1080} height={1080} />
        </div>
      </Card>
      {highlights.map((x) => (
        <Card key={x.t} name={`destaque-${x.f}`} h={1080}>
          <div className="flex h-full w-full flex-col items-center justify-center bg-navy text-white">
            <span className="text-[360px] leading-none">{x.e}</span>
          </div>
        </Card>
      ))}
    </>
  );
}

export function Post1() {
  return (
    <Card name="post1-quem-esta-por-tras">
      <Frame bg="navy">
        <p className="mb-8 font-display text-[40px] font-semibold text-zap">QUEM ESTÁ POR TRÁS</p>
        <H>Prazer, eu sou o Luis 👋</H>
        <P className="text-white/85">
          Já fui assistente virtual de empresas de limpeza nos EUA: atendia cliente, passava orçamento, agendava e pedia avaliação.
        </P>
        <P className="text-white/85">
          Agora criei uma <Hl>recepcionista de IA</Hl> que faz isso 24h, em inglês, espanhol e português.
        </P>
      </Frame>
    </Card>
  );
}

export function Post2() {
  return (
    <>
      <Card name="post2-1">
        <Frame bg="navy" page="1/4">
          <H>
            Você perde cliente <Hl>enquanto limpa</Hl> 😬
          </H>
          <P className="text-white/80">E nem fica sabendo.</P>
          <p className="mt-24 font-display text-[40px] font-semibold text-white/60">arrasta →</p>
        </Frame>
      </Card>
      <Card name="post2-2">
        <Frame page="2/4">
          <p className="font-display text-[260px] font-bold leading-none text-zap">41%</p>
          <P>
            dos pedidos online de serviços residenciais chegam <b>fora do horário comercial</b>.
          </P>
          <p className="mt-8 text-[30px] text-slate-brand">Fonte: Housecall Pro</p>
        </Frame>
      </Card>
      <Card name="post2-3">
        <Frame page="3/4">
          <H>
            Quem responde <Hl>primeiro</Hl> leva o cliente.
          </H>
          <P>Enquanto você limpa, dirige ou dorme, o concorrente responde.</P>
        </Frame>
      </Card>
      <Card name="post2-4">
        <Frame bg="green" page="4/4">
          <H>A ZapFront responde em segundos. Até de madrugada. ⚡</H>
          <P className="text-white/90">Teste a demo grátis: link na bio.</P>
        </Frame>
      </Card>
    </>
  );
}

export function Post4() {
  return (
    <Card name="post4-3-linguas">
      <Frame>
        <H>
          Fala a língua do <Hl>seu cliente</Hl>.
        </H>
        <div className="mt-14 space-y-8">
          <Bubble side="out"><Lang c="EN" /> How much for a deep clean?</Bubble>
          <Bubble side="out"><Lang c="ES" /> ¿Cuánto cuesta una limpieza?</Bubble>
          <Bubble side="out"><Lang c="PT" /> Quanto fica uma faxina?</Bubble>
          <Bubble side="in">⚡ Respondido em segundos, na língua de cada um.</Bubble>
        </div>
      </Frame>
    </Card>
  );
}

export function Post5() {
  return (
    <Card name="post5-quanto-custa">
      <Frame bg="navy">
        <p className="font-display text-[44px] font-semibold text-zap">Quanto custa UMA ligação perdida?</p>
        <div className="mt-14 space-y-6 text-[52px]">
          <p>Limpeza quinzenal: <b>$180</b></p>
          <p>× 26 limpezas por ano</p>
          <div className="h-[3px] w-full bg-white/30" />
          <p className="font-display text-[150px] font-bold leading-none text-zap">$4.680</p>
          <p className="text-white/80">por ano, por cliente recorrente perdido.</p>
        </div>
      </Frame>
    </Card>
  );
}

const MESSAGES = [
  {
    t: "1. Ligação perdida",
    m: "Hi! This is [Company] 👋 Sorry we missed your call, we're probably in the middle of a cleaning. How can we help? We can send you a quote right here by text.",
  },
  {
    t: "2. Orçamento rápido",
    m: "A standard cleaning for a 3 bed / 2 bath home is $170. We have openings Wed at 8:30am or Thu at 1pm. Which works best for you?",
  },
  {
    t: "3. Confirmação",
    m: "✅ You're confirmed for Wed, Jan 14 at 8:30am! Total: $170. We bring all supplies. See you then!",
  },
  {
    t: "4. Lembrete do dia anterior",
    m: "Hi Jessica! Quick reminder: your cleaning is tomorrow at 8:30am. Please let us know how we'll get in (door code, lockbox or key). 😊",
  },
  {
    t: "5. Pedido de avaliação",
    m: "Thank you for choosing us! If you loved your clean, would you leave us a quick Google review? It helps a small business a lot 🙏 [link]",
  },
];

export function Post7() {
  return (
    <>
      <Card name="post7-1">
        <Frame bg="green" page="1/6">
          <H>5 mensagens que toda empresa de limpeza devia ter prontas</H>
          <P className="text-white/90">Salva e copia 📌</P>
        </Frame>
      </Card>
      {MESSAGES.map((x, i) => (
        <Card key={x.t} name={`post7-${i + 2}`}>
          <Frame page={`${i + 2}/6`}>
            <p className="font-display text-[64px] font-bold">{x.t}</p>
            <div className="mt-14">
              <Bubble side="in">{x.m}</Bubble>
            </div>
            <p className="mt-14 text-[34px] text-slate-brand">💡 Na ZapFront, essa mensagem sai sozinha, na hora certa.</p>
          </Frame>
        </Card>
      ))}
    </>
  );
}

export function Post8() {
  return (
    <Card name="post8-22h47">
      <Frame>
        <p className="font-display text-[120px] font-bold leading-none">22h47</p>
        <p className="mt-4 text-[40px] text-slate-brand">Cliente novo pedindo orçamento.</p>
        <div className="mt-12 grid grid-cols-2 gap-8">
          <div className="rounded-[36px] bg-white p-8 shadow">
            <p className="mb-6 font-display text-[38px] font-bold text-red-500">❌ Sem ZapFront</p>
            <div className="rounded-3xl bg-[#d9fdd3] p-6 text-[32px]">Hi! How much for a 3 bed 2 bath?</div>
            <p className="mt-6 text-[32px] text-slate-brand">Visto às 7h da manhã… ele já fechou com outra.</p>
          </div>
          <div className="rounded-[36px] bg-white p-8 shadow">
            <p className="mb-6 font-display text-[38px] font-bold text-zap-dark">✅ Com ZapFront</p>
            <div className="rounded-3xl bg-[#d9fdd3] p-6 text-[32px]">Hi! How much for a 3 bed 2 bath?</div>
            <div className="mt-4 rounded-3xl bg-mint p-6 text-[32px]">$170! Wed 8:30am or Thu 1pm?</div>
            <p className="mt-6 text-[32px] text-slate-brand">Respondido em 8 segundos.</p>
          </div>
        </div>
      </Frame>
    </Card>
  );
}

export function Post9() {
  return (
    <Card name="post9-piloto">
      <Frame bg="green">
        <p className="font-display text-[44px] font-semibold text-navy">🚀 3 VAGAS DE PILOTO</p>
        <H className="mt-6 !text-[76px]">Recepcionista de IA para a sua empresa de limpeza.</H>
        <div className="mt-10 space-y-4 text-[42px] text-white">
          <p>✅ Instalação feita por mim, em português</p>
          <p>✅ Preço especial travado por 6 meses</p>
          <p>✅ Inglês, espanhol e português</p>
        </div>
        <p className="mt-14 inline-block self-start rounded-full bg-navy px-10 py-5 font-display text-[42px] font-bold">
          Teste a demo: link na bio
        </p>
      </Frame>
    </Card>
  );
}
