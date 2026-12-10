import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Post1, Post2, Post4, Post5, Post7, Post8, Post9, ProfileAndHighlights } from "./cards";

export const metadata: Metadata = { title: "Estúdio de artes — ZapFront", robots: { index: false } };

function Row({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {note && <p className="mb-4 text-sm text-slate-brand">{note}</p>}
      <div className="flex flex-wrap gap-6">{children}</div>
    </section>
  );
}

// Ferramenta interna: só abre no computador, com `npm run dev`. No site publicado, dá 404.
export default function StudioPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Estúdio de artes 🎨</h1>
      <p className="mb-10 mt-2 text-slate-600">
        Clique para baixar cada arte em PNG no tamanho do Instagram (posts 1080×1350, perfil e destaques 1080×1080).
        As legendas estão no arquivo 04-instagram-facebook.md.
      </p>
      <Row title="Perfil e destaques"><ProfileAndHighlights /></Row>
      <Row title="Post 1 — Quem está por trás" note="Melhor ainda com uma foto sua real. Esta arte é a alternativa."><Post1 /></Row>
      <Row title="Post 2 — Carrossel: você perde cliente enquanto limpa"><Post2 /></Row>
      <Row title="Post 3 e Post 6 — Vídeos" note="Gravação de tela da demo; roteiro no 04-instagram-facebook.md."><span /></Row>
      <Row title="Post 4 — Fala a língua do seu cliente"><Post4 /></Row>
      <Row title="Post 5 — Quanto custa uma ligação perdida"><Post5 /></Row>
      <Row title="Post 7 — Carrossel: 5 mensagens prontas"><Post7 /></Row>
      <Row title="Post 8 — 22h47"><Post8 /></Row>
      <Row title="Post 9 — Vagas de piloto"><Post9 /></Row>
    </main>
  );
}
