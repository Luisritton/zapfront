import type { BusinessConfig, CleaningType, ExtraKey, Frequency } from "./business";

// Ficha de cadastro preenchida pela empresa cliente.
// É convertida em BusinessConfig (o "cérebro" do agente) por intakeToConfig().

export type Lang = "pt" | "en" | "es";

export interface Intake {
  submittedAt: string;
  formLanguage: "pt" | "en";
  contact: { ownerName: string; ownerPhone: string; ownerEmail: string; ownerLanguage: Lang };
  company: {
    businessName: string;
    legalName: string;
    ein: string;
    city: string;
    state: string;
    serviceZips: string;
    website: string;
    instagram: string;
    googleReviewUrl: string;
  };
  schedule: {
    workDays: number[];
    startTimes: string;
    teams: number;
    maxJobsPerDay: number;
    minNoticeHours: number;
    calendarTool: string;
    calendarEmail: string;
    bookingMode: "owner_approval" | "auto";
  };
  pricing: {
    services: Record<CleaningType, { enabled: boolean; base: number; perExtraBedroom: number; perExtraBathroom: number }>;
    extras: Record<ExtraKey, { enabled: boolean; price: number }>;
    customExtras: string;
    minimum: number;
    discounts: Record<Exclude<Frequency, "one_time">, number>; // em %
    maxBedroomsAutoQuote: number;
  };
  policies: {
    cancellation: string;
    paymentMethods: string[];
    deposit: string;
    bringSupplies: boolean;
    insured: boolean;
    petFriendly: boolean;
    customerHome: string;
  };
  ai: {
    tone: "friendly" | "professional" | "fun";
    faq: string;
    neverDo: string[];
    neverDoCustom: string;
    notes: string;
  };
  consent: boolean;
}

export const CLEANING_TYPES: CleaningType[] = ["standard", "deep", "move", "airbnb"];
export const EXTRA_KEYS: ExtraKey[] = ["oven", "fridge", "inside_windows", "cabinets", "laundry", "eco_products"];

const num = (v: FormDataEntryValue | null, fallback = 0) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
const str = (v: FormDataEntryValue | null, max = 500) => String(v ?? "").trim().slice(0, max);

// Lê o formulário HTML e monta a ficha.
export function intakeFromFormData(fd: FormData, formLanguage: "pt" | "en"): Intake {
  const services = Object.fromEntries(
    CLEANING_TYPES.map((t) => [
      t,
      {
        enabled: fd.get(`svc_${t}_on`) === "on",
        base: num(fd.get(`svc_${t}_base`)),
        perExtraBedroom: num(fd.get(`svc_${t}_bed`)),
        perExtraBathroom: num(fd.get(`svc_${t}_bath`)),
      },
    ]),
  ) as Intake["pricing"]["services"];
  const extras = Object.fromEntries(
    EXTRA_KEYS.map((k) => [k, { enabled: fd.get(`extra_${k}_on`) === "on", price: num(fd.get(`extra_${k}_price`)) }]),
  ) as Intake["pricing"]["extras"];

  return {
    submittedAt: new Date().toISOString(),
    formLanguage,
    contact: {
      ownerName: str(fd.get("ownerName"), 100),
      ownerPhone: str(fd.get("ownerPhone"), 40),
      ownerEmail: str(fd.get("ownerEmail"), 120),
      ownerLanguage: (str(fd.get("ownerLanguage")) as Lang) || "pt",
    },
    company: {
      businessName: str(fd.get("businessName"), 120),
      legalName: str(fd.get("legalName"), 120),
      ein: str(fd.get("ein"), 20),
      city: str(fd.get("city"), 80),
      state: str(fd.get("state"), 20),
      serviceZips: str(fd.get("serviceZips"), 1000),
      website: str(fd.get("website"), 200),
      instagram: str(fd.get("instagram"), 100),
      googleReviewUrl: str(fd.get("googleReviewUrl"), 300),
    },
    schedule: {
      workDays: fd.getAll("workDays").map(Number).filter((d) => d >= 0 && d <= 6),
      startTimes: str(fd.get("startTimes"), 100),
      teams: num(fd.get("teams"), 1),
      maxJobsPerDay: num(fd.get("maxJobsPerDay"), 2),
      minNoticeHours: num(fd.get("minNoticeHours"), 24),
      calendarTool: str(fd.get("calendarTool"), 60),
      calendarEmail: str(fd.get("calendarEmail"), 120),
      bookingMode: fd.get("bookingMode") === "auto" ? "auto" : "owner_approval",
    },
    pricing: {
      services,
      extras,
      customExtras: str(fd.get("customExtras"), 1000),
      minimum: num(fd.get("minimum")),
      discounts: {
        weekly: num(fd.get("disc_weekly")),
        biweekly: num(fd.get("disc_biweekly")),
        monthly: num(fd.get("disc_monthly")),
      },
      maxBedroomsAutoQuote: num(fd.get("maxBedroomsAutoQuote"), 5),
    },
    policies: {
      cancellation: str(fd.get("cancellation"), 1000),
      paymentMethods: fd.getAll("paymentMethods").map((v) => str(v, 30)),
      deposit: str(fd.get("deposit"), 300),
      bringSupplies: fd.get("bringSupplies") === "yes",
      insured: fd.get("insured") === "yes",
      petFriendly: fd.get("petFriendly") === "yes",
      customerHome: str(fd.get("customerHome"), 300),
    },
    ai: {
      tone: (str(fd.get("tone")) as Intake["ai"]["tone"]) || "friendly",
      faq: str(fd.get("faq"), 3000),
      neverDo: fd.getAll("neverDo").map((v) => str(v, 200)),
      neverDoCustom: str(fd.get("neverDoCustom"), 1500),
      notes: str(fd.get("notes"), 2000),
    },
    consent: fd.get("consent") === "on",
  };
}

export function validateIntake(i: Intake): string[] {
  const errors: string[] = [];
  if (!i.contact.ownerName) errors.push("ownerName");
  if (!i.contact.ownerPhone) errors.push("ownerPhone");
  if (!i.company.businessName) errors.push("businessName");
  if (!i.company.serviceZips) errors.push("serviceZips");
  if (i.schedule.workDays.length === 0) errors.push("workDays");
  if (!CLEANING_TYPES.some((t) => i.pricing.services[t].enabled && i.pricing.services[t].base > 0)) errors.push("services");
  if (!i.consent) errors.push("consent");
  return errors;
}

const TONES = {
  friendly: "Warm, short, friendly. Like a friendly front desk. Max 3 short sentences per message unless listing a quote.",
  professional: "Polite, concise and professional. Max 3 short sentences per message unless listing a quote.",
  fun: "Upbeat and fun with an occasional emoji, but always clear. Max 3 short sentences per message unless listing a quote.",
};

// Converte a ficha na configuração que o agente usa. Revisar à mão antes de ligar o cliente.
export function intakeToConfig(i: Intake): BusinessConfig {
  const zips = i.company.serviceZips.split(/[\s,;]+/).filter((z) => /^\d{3,5}$/.test(z));
  // Aceita "8:30", "13:00", "1pm", "1:30 pm".
  const slots = [
    ...new Set(
      i.schedule.startTimes
        .toLowerCase()
        .split(/[,;]+/)
        .map((t) => t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/))
        .filter(Boolean)
        .map((m) => {
          let h = Number(m![1]);
          if (m![3] === "pm" && h < 12) h += 12;
          if (m![3] === "am" && h === 12) h = 0;
          return `${String(h).padStart(2, "0")}:${m![2] ?? "00"}`;
        })
        .filter((t) => Number(t.slice(0, 2)) < 24),
    ),
  ].sort();
  const extrasDefaults: BusinessConfig["pricing"]["extras"] = {
    oven: { label: "Inside oven", price: 0 },
    fridge: { label: "Inside fridge", price: 0 },
    inside_windows: { label: "Inside windows", price: 0 },
    cabinets: { label: "Inside cabinets", price: 0 },
    laundry: { label: "Laundry (per load)", price: 0 },
    eco_products: { label: "Eco-friendly products", price: 0 },
  };
  const extras = Object.fromEntries(
    EXTRA_KEYS.filter((k) => i.pricing.extras[k].enabled && i.pricing.extras[k].price > 0).map((k) => [k, { ...extrasDefaults[k], price: i.pricing.extras[k].price }]),
  ) as BusinessConfig["pricing"]["extras"];
  const base = Object.fromEntries(
    CLEANING_TYPES.map((t) => {
      const s = i.pricing.services[t];
      return [t, { base: s.base, perExtraBedroom: s.perExtraBedroom, perExtraBathroom: s.perExtraBathroom }];
    }),
  ) as BusinessConfig["pricing"]["base"];
  // Serviço sem preço conta como "não oferecido"; extra marcado sem preço vira orçamento manual.
  const disabled = CLEANING_TYPES.filter((t) => !i.pricing.services[t].enabled || i.pricing.services[t].base <= 0);
  const extrasNoPrice = EXTRA_KEYS.filter((k) => i.pricing.extras[k].enabled && i.pricing.extras[k].price <= 0);

  const policies = [
    i.policies.cancellation && `Cancellation: ${i.policies.cancellation}`,
    i.policies.paymentMethods.length && `Payment: ${i.policies.paymentMethods.join(", ")}.`,
    i.policies.deposit && `Deposit: ${i.policies.deposit}`,
    i.policies.bringSupplies ? "We bring all supplies and equipment." : "Customer provides supplies.",
    i.policies.insured && "Fully insured and bonded.",
    i.policies.petFriendly ? "Pet friendly." : "Ask the owner before booking homes with pets.",
    i.policies.customerHome && `Access: ${i.policies.customerHome}`,
  ].filter(Boolean) as string[];

  const faq = i.ai.faq
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [q, ...a] = l.split("?");
      return a.length ? { q: `${q.trim()}?`, a: a.join("?").trim() } : { q: l, a: "" };
    });

  return {
    id: i.company.businessName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    name: i.company.businessName,
    city: `${i.company.city}, ${i.company.state}`,
    timezone: "America/New_York", // REVISAR conforme o estado
    ownerName: i.contact.ownerName.split(" ")[0],
    ownerLanguage: i.contact.ownerLanguage,
    serviceAreas: [{ label: i.company.city, zipPrefixes: zips }],
    hours: { days: i.schedule.workDays, slots: slots.length ? slots : ["08:30", "13:00"] },
    minNoticeHours: i.schedule.minNoticeHours,
    bookingMode: i.schedule.bookingMode,
    pricing: {
      minimum: i.pricing.minimum,
      base,
      extras,
      frequencyDiscount: {
        one_time: 0,
        weekly: i.pricing.discounts.weekly / 100,
        biweekly: i.pricing.discounts.biweekly / 100,
        monthly: i.pricing.discounts.monthly / 100,
      },
      maxBedroomsAutoQuote: i.pricing.maxBedroomsAutoQuote || 5,
    },
    policies,
    faq,
    neverDo: [
      ...i.ai.neverDo,
      ...i.ai.neverDoCustom.split(/\n+/).map((l) => l.trim()).filter(Boolean),
      ...disabled.map((t) => `We do not offer ${t} cleanings: hand off to the owner if asked.`),
      ...(extrasNoPrice.length ? [`Add-ons quoted manually by the owner: ${extrasNoPrice.join(", ")}.`] : []),
      ...(i.pricing.customExtras ? [`Other extras the owner quotes manually: ${i.pricing.customExtras}`] : []),
    ],
    googleReviewUrl: i.company.googleReviewUrl,
    tone: TONES[i.ai.tone] ?? TONES.friendly,
  };
}
