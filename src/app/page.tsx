import Image from "next/image";
import { Suspense } from "react";
import DemoChat from "./demo-chat";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <Image src="/logo.svg" alt="ZapFront" width={180} height={46} priority />
        <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-zap-dark">DEMO ao vivo</span>
      </header>

      <section className="mb-10 max-w-3xl">
        <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
          Nunca mais perca um cliente porque estava no meio de uma limpeza.
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          A ZapFront é a recepcionista de IA da sua empresa nos EUA: responde em segundos, em inglês, espanhol e
          português, passa orçamento, agenda e pede avaliação no Google. Teste agora como se fosse um cliente da{" "}
          <strong>Palmetto Shine Cleaning</strong> (empresa fictícia de Orlando).
        </p>
      </section>

      {/* A demo depende da data de hoje (agenda), então é gerada a cada visita. */}
      <Suspense fallback={<p className="py-20 text-center text-slate-brand">Carregando demo…</p>}>
        <DemoChat />
      </Suspense>

      <footer className="mt-16 border-t pt-6 text-center text-sm text-slate-brand">
        ZapFront · Demo com empresa e dados fictícios.
      </footer>
    </main>
  );
}
