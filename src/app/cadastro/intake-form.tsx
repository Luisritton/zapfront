"use client";

import { useState, type ReactNode } from "react";

type L = "pt" | "en";

const T = {
  title: { pt: "Ficha de cadastro da sua empresa", en: "Your business setup form" },
  intro: {
    pt: "Com essas informações, a sua recepcionista de IA fica pronta em menos de 1 hora. Leva uns 10 minutos. Se não souber algo, deixe em branco que a gente ajusta junto.",
    en: "With this info your AI front desk is ready in under 1 hour. It takes about 10 minutes. If you're not sure about something, leave it blank and we'll sort it out together.",
  },
  s1: { pt: "1. Seu contato", en: "1. Your contact" },
  ownerName: { pt: "Seu nome", en: "Your name" },
  ownerPhone: { pt: "WhatsApp / celular (com DDD dos EUA)", en: "WhatsApp / cell phone" },
  ownerEmail: { pt: "E-mail", en: "Email" },
  ownerLanguage: { pt: "Em que idioma você quer receber os avisos?", en: "Which language do you want your notifications in?" },
  s2: { pt: "2. Empresa", en: "2. Business" },
  businessName: { pt: "Nome da empresa (como o cliente conhece)", en: "Business name (as customers know it)" },
  legalName: { pt: "Nome legal da LLC", en: "Legal LLC name" },
  ein: { pt: "EIN (necessário para liberar o SMS nos EUA)", en: "EIN (required to enable US texting)" },
  city: { pt: "Cidade principal", en: "Main city" },
  state: { pt: "Estado (ex.: FL)", en: "State (e.g. FL)" },
  serviceZips: { pt: "CEPs (ZIP codes) que você atende, separados por vírgula", en: "ZIP codes you serve, comma separated" },
  website: { pt: "Site (se tiver)", en: "Website (if any)" },
  instagram: { pt: "Instagram", en: "Instagram" },
  googleReviewUrl: { pt: "Link para avaliação no Google", en: "Google review link" },
  s3: { pt: "3. Agenda", en: "3. Schedule" },
  workDays: { pt: "Dias em que vocês trabalham", en: "Days you work" },
  startTimes: { pt: "Horários de início das limpezas (ex.: 8:30, 13:00)", en: "Cleaning start times (e.g. 8:30, 13:00)" },
  teams: { pt: "Quantas equipes?", en: "How many teams?" },
  maxJobsPerDay: { pt: "Máximo de limpezas por dia", en: "Max cleanings per day" },
  minNoticeHours: { pt: "Antecedência mínima (horas)", en: "Minimum notice (hours)" },
  calendarTool: { pt: "Onde vocês controlam a agenda hoje?", en: "Where do you keep your schedule today?" },
  calendarEmail: { pt: "E-mail da agenda (se for Google Agenda)", en: "Calendar email (if Google Calendar)" },
  bookingMode: { pt: "Como a IA deve agendar?", en: "How should the AI book?" },
  approval: { pt: "Segura o horário e eu aprovo com um toque (recomendado no começo)", en: "Hold the slot and I approve with one tap (recommended at first)" },
  auto: { pt: "Confirma direto e só me avisa", en: "Confirm right away and just notify me" },
  s4: { pt: "4. Preços", en: "4. Pricing" },
  pricingHelp: {
    pt: "Preço da casa de 1 quarto e 1 banheiro, e quanto soma por quarto e por banheiro a mais. Desmarque o que vocês não fazem.",
    en: "Price for a 1 bed / 1 bath home, plus how much each extra bedroom and bathroom adds. Uncheck what you don't offer.",
  },
  base: { pt: "Base (1q/1b)", en: "Base (1bd/1ba)" },
  perBed: { pt: "+ por quarto", en: "+ per bedroom" },
  perBath: { pt: "+ por banheiro", en: "+ per bathroom" },
  extras: { pt: "Extras", en: "Add-ons" },
  customExtras: { pt: "Outros extras e preços (opcional)", en: "Other add-ons and prices (optional)" },
  minimum: { pt: "Valor mínimo por limpeza (US$)", en: "Minimum per cleaning ($)" },
  discounts: { pt: "Desconto para limpeza recorrente (%)", en: "Recurring cleaning discount (%)" },
  weekly: { pt: "Semanal", en: "Weekly" },
  biweekly: { pt: "Quinzenal", en: "Biweekly" },
  monthly: { pt: "Mensal", en: "Monthly" },
  maxBedrooms: { pt: "Acima de quantos quartos você prefere fazer o orçamento pessoalmente?", en: "Above how many bedrooms do you prefer to quote yourself?" },
  s5: { pt: "5. Regras e políticas", en: "5. Policies" },
  cancellation: { pt: "Política de cancelamento", en: "Cancellation policy" },
  paymentMethods: { pt: "Formas de pagamento", en: "Payment methods" },
  deposit: { pt: "Cobra sinal/depósito? Como?", en: "Do you charge a deposit? How?" },
  bringSupplies: { pt: "Vocês levam os produtos?", en: "Do you bring supplies?" },
  insured: { pt: "Têm seguro (insured/bonded)?", en: "Insured and bonded?" },
  petFriendly: { pt: "Aceitam casas com pets?", en: "Pet friendly?" },
  customerHome: { pt: "O cliente precisa estar em casa? Como funciona a entrada?", en: "Does the customer need to be home? How do you get in?" },
  s6: { pt: "6. Jeito de falar da IA", en: "6. How the AI should talk" },
  tone: { pt: "Tom de voz", en: "Tone" },
  friendly: { pt: "Simpático", en: "Friendly" },
  professional: { pt: "Profissional", en: "Professional" },
  fun: { pt: "Descontraído", en: "Fun" },
  faq: { pt: "Perguntas que os clientes sempre fazem (uma por linha: pergunta? resposta)", en: "Questions customers always ask (one per line: question? answer)" },
  neverDo: { pt: "O que a IA NUNCA deve fazer", en: "What the AI must NEVER do" },
  neverDoCustom: { pt: "Outras regras (uma por linha)", en: "Other rules (one per line)" },
  notes: { pt: "Algo mais que a gente deva saber?", en: "Anything else we should know?" },
  consent: {
    pt: "Autorizo a ZapFront a responder clientes em nome da minha empresa usando estas informações.",
    en: "I authorize ZapFront to reply to customers on behalf of my business using this information.",
  },
  submit: { pt: "Enviar ficha", en: "Submit form" },
  sending: { pt: "Enviando…", en: "Sending…" },
  yes: { pt: "Sim", en: "Yes" },
  no: { pt: "Não", en: "No" },
  required: { pt: "Preencha os campos obrigatórios:", en: "Please fill in the required fields:" },
  doneTitle: { pt: "Ficha recebida! 🎉", en: "Form received! 🎉" },
  doneText: {
    pt: "Obrigado! Vamos configurar sua recepcionista e te chamar no WhatsApp para testar antes de ligar.",
    en: "Thank you! We'll set up your front desk and reach out on WhatsApp to test it before going live.",
  },
  fallback: {
    pt: "Não conseguimos salvar online agora. Baixe a ficha e envie para a gente pelo WhatsApp ou e-mail:",
    en: "We couldn't save it online right now. Download the form and send it to us by WhatsApp or email:",
  },
  download: { pt: "Baixar ficha", en: "Download form" },
} as const;

const DAYS = { pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
const SERVICES = [
  { key: "standard", pt: "Limpeza padrão", en: "Standard cleaning", d: [120, 25, 20] },
  { key: "deep", pt: "Limpeza pesada (deep)", en: "Deep cleaning", d: [180, 40, 30] },
  { key: "move", pt: "Mudança (move-in/out)", en: "Move-in / move-out", d: [220, 45, 35] },
  { key: "airbnb", pt: "Airbnb / temporada", en: "Airbnb turnover", d: [95, 20, 15] },
];
const EXTRAS = [
  { key: "oven", pt: "Dentro do forno", en: "Inside oven", d: 35 },
  { key: "fridge", pt: "Dentro da geladeira", en: "Inside fridge", d: 35 },
  { key: "inside_windows", pt: "Janelas por dentro", en: "Inside windows", d: 45 },
  { key: "cabinets", pt: "Dentro dos armários", en: "Inside cabinets", d: 40 },
  { key: "laundry", pt: "Lavar roupa (por carga)", en: "Laundry (per load)", d: 25 },
  { key: "eco_products", pt: "Produtos ecológicos", en: "Eco-friendly products", d: 10 },
];
const CALENDARS = ["Google Calendar", "Jobber", "Housecall Pro", "BookingKoala", "Launch27", "Papel / WhatsApp", "Outro / Other"];
const PAYMENTS = ["Zelle", "Venmo", "Cash App", "Card", "Cash", "Check"];
const NEVER = [
  { pt: "Nunca dar desconto além dos listados", en: "Never give discounts other than the listed ones", v: "Never give discounts other than the listed recurring discounts." },
  { pt: "Nunca aceitar dejetos de animais, mofo ou acumuladores", en: "Never accept pet waste, mold or hoarding jobs", v: "Never accept biohazard, mold remediation, pet waste cleanup or hoarding jobs." },
  { pt: "Nunca prometer o nome de uma faxineira específica", en: "Never promise a specific cleaner", v: "Never promise a specific cleaner's name." },
  { pt: "Nunca confirmar limpeza no mesmo dia sem falar comigo", en: "Never confirm same-day jobs without me", v: "Never confirm same-day cleanings: hand off to the owner." },
];

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-zap";

function Field({ label, children, req }: { label: string; children: ReactNode; req?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">
        {label} {req && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 font-display text-lg font-bold">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function YesNo({ name, l, def = "yes" }: { name: string; l: L; def?: "yes" | "no" }) {
  return (
    <div className="flex gap-4 text-sm">
      {(["yes", "no"] as const).map((v) => (
        <label key={v} className="flex items-center gap-1.5">
          <input type="radio" name={name} value={v} defaultChecked={def === v} className="accent-zap" /> {T[v][l]}
        </label>
      ))}
    </div>
  );
}

export default function IntakeForm() {
  const [l, setL] = useState<L>("pt");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "fallback">("idle");
  const [errors, setErrors] = useState<string[]>([]);
  const [backup, setBackup] = useState<string | null>(null);
  const t = (k: keyof typeof T) => T[k][l];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrors([]);
    const fd = new FormData(e.currentTarget);
    fd.set("formLanguage", l);
    try {
      const res = await fetch("/api/intake", { method: "POST", body: fd });
      const data = await res.json();
      if (res.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus("idle");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res.ok && data.saved) {
        setStatus("done");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setBackup(JSON.stringify(data.intake ?? Object.fromEntries(fd), null, 2));
      setStatus("fallback");
    } catch {
      setBackup(JSON.stringify(Object.fromEntries(fd), null, 2));
      setStatus("fallback");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-2xl font-bold">{t("doneTitle")}</h1>
        <p className="mt-3 text-slate-600">{t("doneText")}</p>
      </div>
    );
  }

  const labelFor: Record<string, string> = {
    ownerName: t("ownerName"), ownerPhone: t("ownerPhone"), businessName: t("businessName"),
    serviceZips: t("serviceZips"), workDays: t("workDays"), services: t("s4"), consent: t("consent"),
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{t("title")}</h1>
          <p className="mt-2 text-slate-600">{t("intro")}</p>
        </div>
        <div className="flex shrink-0 overflow-hidden rounded-full border border-slate-300 text-sm">
          {(["pt", "en"] as const).map((x) => (
            <button
              type="button"
              key={x}
              onClick={() => setL(x)}
              className={`px-3 py-1.5 ${l === x ? "bg-navy text-white" : "bg-white"}`}
            >
              {x === "pt" ? "🇧🇷 PT" : "🇺🇸 EN"}
            </button>
          ))}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {t("required")} {errors.map((e) => labelFor[e] ?? e).join(" · ")}
        </div>
      )}

      <Section title={t("s1")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("ownerName")} req><input name="ownerName" className={input} autoComplete="name" /></Field>
          <Field label={t("ownerPhone")} req><input name="ownerPhone" className={input} type="tel" placeholder="+1 (407) 555-0100" /></Field>
          <Field label={t("ownerEmail")}><input name="ownerEmail" className={input} type="email" /></Field>
          <Field label={t("ownerLanguage")}>
            <select name="ownerLanguage" className={input} defaultValue="pt">
              <option value="pt">Português</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </Field>
        </div>
      </Section>

      <Section title={t("s2")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("businessName")} req><input name="businessName" className={input} /></Field>
          <Field label={t("legalName")}><input name="legalName" className={input} placeholder="Example Cleaning LLC" /></Field>
          <Field label={t("ein")}><input name="ein" className={input} placeholder="12-3456789" /></Field>
          <div className="grid grid-cols-[1fr_90px] gap-3">
            <Field label={t("city")}><input name="city" className={input} placeholder="Orlando" /></Field>
            <Field label={t("state")}><input name="state" className={input} placeholder="FL" maxLength={2} /></Field>
          </div>
        </div>
        <Field label={t("serviceZips")} req>
          <textarea name="serviceZips" className={input} rows={2} placeholder="32801, 32803, 32804, 32789…" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("website")}><input name="website" className={input} placeholder="https://" /></Field>
          <Field label={t("instagram")}><input name="instagram" className={input} placeholder="@" /></Field>
          <Field label={t("googleReviewUrl")}><input name="googleReviewUrl" className={input} placeholder="https://g.page/r/…" /></Field>
        </div>
      </Section>

      <Section title={t("s3")}>
        <Field label={t("workDays")} req>
          <div className="flex flex-wrap gap-2">
            {DAYS[l].map((d, i) => (
              <label key={i} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
                <input type="checkbox" name="workDays" value={i} defaultChecked={i >= 1 && i <= 6} className="accent-zap" /> {d}
              </label>
            ))}
          </div>
        </Field>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label={t("startTimes")}><input name="startTimes" className={input} defaultValue="8:30, 13:00" /></Field>
          <Field label={t("teams")}><input name="teams" type="number" min={1} defaultValue={1} className={input} /></Field>
          <Field label={t("maxJobsPerDay")}><input name="maxJobsPerDay" type="number" min={1} defaultValue={2} className={input} /></Field>
          <Field label={t("minNoticeHours")}><input name="minNoticeHours" type="number" min={0} defaultValue={24} className={input} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("calendarTool")}>
            <select name="calendarTool" className={input} defaultValue="Google Calendar">
              {CALENDARS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label={t("calendarEmail")}><input name="calendarEmail" type="email" className={input} /></Field>
        </div>
        <Field label={t("bookingMode")}>
          <div className="space-y-1.5 text-sm">
            <label className="flex items-center gap-2"><input type="radio" name="bookingMode" value="owner_approval" defaultChecked className="accent-zap" /> {t("approval")}</label>
            <label className="flex items-center gap-2"><input type="radio" name="bookingMode" value="auto" className="accent-zap" /> {t("auto")}</label>
          </div>
        </Field>
      </Section>

      <Section title={t("s4")}>
        <p className="text-sm text-slate-600">{t("pricingHelp")}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-2" />
                <th className="pb-2 font-medium">{t("base")}</th>
                <th className="pb-2 font-medium">{t("perBed")}</th>
                <th className="pb-2 font-medium">{t("perBath")}</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((s) => (
                <tr key={s.key} className="border-t border-slate-100">
                  <td className="py-2 pr-2">
                    <label className="flex items-center gap-2 font-medium">
                      <input type="checkbox" name={`svc_${s.key}_on`} defaultChecked className="accent-zap" /> {s[l]}
                    </label>
                  </td>
                  {(["base", "bed", "bath"] as const).map((f, idx) => (
                    <td key={f} className="py-2 pr-2">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400">$</span>
                        <input name={`svc_${s.key}_${f}`} type="number" min={0} step="1" placeholder={String(s.d[idx])} className={`${input} w-24`} />
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Field label={t("extras")}>
          <div className="grid gap-2 sm:grid-cols-2">
            {EXTRAS.map((x) => (
              <div key={x.key} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name={`extra_${x.key}_on`} defaultChecked className="accent-zap" /> {x[l]}
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">$</span>
                  <input name={`extra_${x.key}_price`} type="number" min={0} placeholder={String(x.d)} className="w-20 rounded-md border border-slate-300 px-2 py-1 outline-none focus:border-zap" />
                </div>
              </div>
            ))}
          </div>
        </Field>
        <Field label={t("customExtras")}><input name="customExtras" className={input} placeholder="Baseboards $30, Garage $60…" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("minimum")}><input name="minimum" type="number" min={0} placeholder="120" className={input} /></Field>
          <Field label={t("maxBedrooms")}><input name="maxBedroomsAutoQuote" type="number" min={1} defaultValue={5} className={input} /></Field>
        </div>
        <Field label={t("discounts")}>
          <div className="grid grid-cols-3 gap-3">
            {(["weekly", "biweekly", "monthly"] as const).map((f, i) => (
              <label key={f} className="text-sm">
                <span className="mb-1 block text-slate-500">{t(f)}</span>
                <div className="flex items-center gap-1">
                  <input name={`disc_${f}`} type="number" min={0} max={50} defaultValue={[15, 10, 5][i]} className={input} />
                  <span className="text-slate-400">%</span>
                </div>
              </label>
            ))}
          </div>
        </Field>
      </Section>

      <Section title={t("s5")}>
        <Field label={t("cancellation")}>
          <input name="cancellation" className={input} placeholder={l === "pt" ? "Ex.: 48h de antecedência, senão taxa de $50" : "e.g. 48h notice or a $50 fee"} />
        </Field>
        <Field label={t("paymentMethods")}>
          <div className="flex flex-wrap gap-2">
            {PAYMENTS.map((p) => (
              <label key={p} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
                <input type="checkbox" name="paymentMethods" value={p} className="accent-zap" /> {p}
              </label>
            ))}
          </div>
        </Field>
        <Field label={t("deposit")}><input name="deposit" className={input} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("bringSupplies")}><YesNo name="bringSupplies" l={l} /></Field>
          <Field label={t("insured")}><YesNo name="insured" l={l} /></Field>
          <Field label={t("petFriendly")}><YesNo name="petFriendly" l={l} /></Field>
        </div>
        <Field label={t("customerHome")}><input name="customerHome" className={input} placeholder={l === "pt" ? "Ex.: não precisa; lockbox ou código" : "e.g. not needed; lockbox or door code"} /></Field>
      </Section>

      <Section title={t("s6")}>
        <Field label={t("tone")}>
          <div className="flex gap-4 text-sm">
            {(["friendly", "professional", "fun"] as const).map((v) => (
              <label key={v} className="flex items-center gap-1.5">
                <input type="radio" name="tone" value={v} defaultChecked={v === "friendly"} className="accent-zap" /> {t(v)}
              </label>
            ))}
          </div>
        </Field>
        <Field label={t("faq")}>
          <textarea name="faq" rows={4} className={input} placeholder={"How long does it take? About 2-3 hours for a 3 bed / 2 bath.\nDo you clean offices? Small offices yes, the owner sends a quote."} />
        </Field>
        <Field label={t("neverDo")}>
          <div className="space-y-1.5 text-sm">
            {NEVER.map((n) => (
              <label key={n.v} className="flex items-center gap-2">
                <input type="checkbox" name="neverDo" value={n.v} defaultChecked className="accent-zap" /> {n[l]}
              </label>
            ))}
          </div>
        </Field>
        <Field label={t("neverDoCustom")}><textarea name="neverDoCustom" rows={2} className={input} /></Field>
        <Field label={t("notes")}><textarea name="notes" rows={3} className={input} /></Field>
      </Section>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" className="mt-1 accent-zap" /> <span>{t("consent")} <span className="text-red-500">*</span></span>
      </label>

      {status === "fallback" && backup && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p>{t("fallback")}</p>
          <a
            className="mt-2 inline-block rounded-lg bg-navy px-4 py-2 font-semibold text-white"
            href={URL.createObjectURL(new Blob([backup], { type: "application/json" }))}
            download="zapfront-ficha.json"
          >
            ⬇ {t("download")}
          </a>
        </div>
      )}

      <button
        disabled={status === "sending"}
        className="w-full rounded-xl bg-zap py-3 font-display text-lg font-bold text-white hover:bg-zap-dark disabled:opacity-60"
      >
        {status === "sending" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
