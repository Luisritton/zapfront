import { Suspense } from "react";
import DemoChat from "./demo-chat";
import Landing from "./landing";

export default function Home() {
  return (
    <Landing>
      {/* A demo depende da data de hoje (agenda), então é gerada a cada visita. */}
      <Suspense fallback={<p className="py-20 text-center text-slate-brand">…</p>}>
        <DemoChat />
      </Suspense>
    </Landing>
  );
}
