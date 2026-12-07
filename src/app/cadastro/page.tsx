import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import IntakeForm from "./intake-form";

export const metadata: Metadata = {
  title: "Ficha de cadastro — ZapFront",
  robots: { index: false },
};

export default function CadastroPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="mb-8">
        <Link href="/">
          <Image src="/logo.svg" alt="ZapFront" width={160} height={41} priority />
        </Link>
      </header>
      <IntakeForm />
      <p className="mt-8 text-center text-xs text-slate-brand">
        🔒 Seus dados são usados só para configurar o seu atendimento. · Your data is only used to set up your front desk.
      </p>
    </main>
  );
}
