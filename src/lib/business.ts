// Configuração de UMA empresa cliente. É o que a "ficha de cadastro" preenche.
// A empresa abaixo é FICTÍCIA e existe só para a demo.

export type CleaningType = "standard" | "deep" | "move" | "airbnb";
export type Frequency = "one_time" | "weekly" | "biweekly" | "monthly";
export type ExtraKey = "oven" | "fridge" | "inside_windows" | "cabinets" | "laundry" | "eco_products";

export interface BusinessConfig {
  id: string;
  name: string;
  city: string;
  timezone: string;
  ownerName: string;
  ownerLanguage: "pt" | "en" | "es";
  serviceAreas: { label: string; zipPrefixes: string[] }[];
  hours: { days: number[]; slots: string[] }; // 0 = domingo; horários "HH:MM"
  minNoticeHours: number;
  // "owner_approval": a IA segura o horário e a dona aprova com um toque. "auto": a IA confirma direto.
  bookingMode: "owner_approval" | "auto";
  pricing: {
    minimum: number;
    base: Record<CleaningType, { base: number; perExtraBedroom: number; perExtraBathroom: number }>;
    extras: Record<ExtraKey, { label: string; price: number }>;
    frequencyDiscount: Record<Frequency, number>; // só vale para limpeza padrão
    maxBedroomsAutoQuote: number;
  };
  policies: string[];
  faq: { q: string; a: string }[];
  neverDo: string[];
  googleReviewUrl: string;
  tone: string;
}

export const demoBusiness: BusinessConfig = {
  id: "palmetto-shine",
  name: "Palmetto Shine Cleaning",
  city: "Orlando, FL",
  timezone: "America/New_York",
  ownerName: "Carla",
  ownerLanguage: "pt",
  serviceAreas: [
    { label: "Orlando", zipPrefixes: ["328"] },
    { label: "Winter Park", zipPrefixes: ["32789", "32792"] },
    { label: "Kissimmee", zipPrefixes: ["347"] },
  ],
  hours: { days: [1, 2, 3, 4, 5, 6], slots: ["08:30", "13:00"] },
  minNoticeHours: 24,
  bookingMode: "owner_approval",
  pricing: {
    minimum: 120,
    base: {
      standard: { base: 120, perExtraBedroom: 25, perExtraBathroom: 20 },
      deep: { base: 180, perExtraBedroom: 40, perExtraBathroom: 30 },
      move: { base: 220, perExtraBedroom: 45, perExtraBathroom: 35 },
      airbnb: { base: 95, perExtraBedroom: 20, perExtraBathroom: 15 },
    },
    extras: {
      oven: { label: "Inside oven", price: 35 },
      fridge: { label: "Inside fridge", price: 35 },
      inside_windows: { label: "Inside windows", price: 45 },
      cabinets: { label: "Inside cabinets", price: 40 },
      laundry: { label: "Laundry (per load)", price: 25 },
      eco_products: { label: "Eco-friendly products", price: 10 },
    },
    frequencyDiscount: { one_time: 0, weekly: 0.15, biweekly: 0.1, monthly: 0.05 },
    maxBedroomsAutoQuote: 5,
  },
  policies: [
    "Cancellations or reschedules need 48 hours notice, otherwise a $50 fee applies.",
    "Payment after the cleaning by Zelle, Venmo, card or cash.",
    "We bring all supplies and equipment.",
    "Fully insured and bonded.",
    "Pet friendly. Please let us know about pets in advance.",
    "Customer does not need to be home if we have access (lockbox, code or key).",
  ],
  faq: [
    { q: "How long does a cleaning take?", a: "Standard: 2-3 hours for a 3 bed / 2 bath. Deep and move-out take longer." },
    { q: "Same cleaner every time?", a: "For recurring clients we keep the same team whenever possible." },
    { q: "Do you clean offices?", a: "Small offices yes, but the owner sends a custom quote." },
  ],
  neverDo: [
    "Never give discounts other than the listed recurring discounts.",
    "Never accept biohazard, mold remediation, pet waste cleanup or hoarding jobs.",
    "Never promise a specific cleaner's name.",
    "Never quote homes above the auto-quote bedroom limit: say the owner will send a custom quote.",
  ],
  googleReviewUrl: "https://g.page/r/demo-review-link",
  tone: "Warm, short, professional. Like a friendly front desk. Max 3 short sentences per message unless listing a quote.",
};
