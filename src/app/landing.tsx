"use client";

import Image from "next/image";
import { useEffect, type ReactNode } from "react";
import { demoBusiness } from "@/lib/business";
import { setUiLanguage, useUiLanguage } from "./use-ui-language";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "pt", label: "Português" },
] as const;

export default function Landing({ children }: { children: ReactNode }) {
  const { language, t } = useUiLanguage();

  useEffect(() => {
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  }, [language]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Image src="/logo.svg" alt="ZapFront" width={180} height={46} priority />
        <div className="flex items-center gap-3">
          <div className="flex rounded-full border border-slate-300 bg-white p-0.5 text-xs font-semibold">
            {LANGUAGES.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => setUiLanguage(code)}
                aria-pressed={language === code}
                className={`rounded-full px-3 py-1 ${language === code ? "bg-navy text-white" : "text-slate-600"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold text-zap-dark">{t.liveDemo}</span>
        </div>
      </header>

      <section className="mb-10 max-w-3xl">
        <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{t.heroTitle}</h1>
        <p className="mt-3 text-lg text-slate-600">
          {t.heroBefore}
          <strong>{demoBusiness.name}</strong>
          {t.heroAfter}
        </p>
      </section>

      {children}

      <footer className="mt-16 border-t pt-6 text-center text-sm text-slate-brand">
        {t.footer}{" "}
        <a href="https://github.com/Luisritton/zapfront" className="underline hover:text-navy">
          {t.sourceCode}
        </a>
      </footer>
    </main>
  );
}
