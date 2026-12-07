import type { BusinessConfig, CleaningType, ExtraKey, Frequency } from "./business";

export interface QuoteInput {
  cleaningType: CleaningType;
  bedrooms: number;
  bathrooms: number;
  extras?: ExtraKey[];
  frequency?: Frequency;
}

export type QuoteResult =
  | { ok: true; total: number; lines: { label: string; amount: number }[]; note?: string }
  | { ok: false; reason: string };

// O preço é sempre calculado aqui, em código. A IA nunca inventa preço.
export function calculateQuote(biz: BusinessConfig, input: QuoteInput): QuoteResult {
  const p = biz.pricing;
  const bedrooms = Math.max(1, Math.round(input.bedrooms));
  const bathrooms = Math.max(1, Math.round(input.bathrooms * 2) / 2);
  const type = input.cleaningType;
  const rule = p.base[type];
  if (!rule) return { ok: false, reason: `Unknown cleaning type: ${type}` };
  if (rule.base <= 0) return { ok: false, reason: "This service is not offered. Hand off to the owner." };
  if (bedrooms > p.maxBedroomsAutoQuote) {
    return { ok: false, reason: "Home is above the auto-quote limit. The owner will send a custom quote." };
  }

  const lines: { label: string; amount: number }[] = [];
  const labels: Record<CleaningType, string> = {
    standard: "Standard cleaning",
    deep: "Deep cleaning",
    move: "Move-in/move-out cleaning",
    airbnb: "Airbnb turnover",
  };
  const base =
    rule.base + (bedrooms - 1) * rule.perExtraBedroom + Math.ceil(bathrooms - 1) * rule.perExtraBathroom;
  lines.push({ label: `${labels[type]} (${bedrooms} bed / ${bathrooms} bath)`, amount: base });

  let total = base;
  const frequency = input.frequency ?? "one_time";
  let note: string | undefined;
  if (frequency !== "one_time") {
    if (type === "standard") {
      const discount = -Math.round(base * p.frequencyDiscount[frequency]);
      lines.push({ label: `Recurring discount (${frequency})`, amount: discount });
      total += discount;
    } else {
      note = "Recurring discounts apply to standard cleanings only.";
    }
  }

  for (const key of new Set(input.extras ?? [])) {
    const extra = p.extras[key];
    if (extra) {
      lines.push({ label: extra.label, amount: extra.price });
      total += extra.price;
    }
  }

  if (total < p.minimum) {
    lines.push({ label: "Minimum charge adjustment", amount: p.minimum - total });
    total = p.minimum;
  }
  return { ok: true, total, lines, note };
}

export function checkServiceArea(biz: BusinessConfig, zip: string) {
  const clean = zip.trim().slice(0, 5);
  const area = biz.serviceAreas.find((a) => a.zipPrefixes.some((p) => clean.startsWith(p)));
  return area ? { served: true, area: area.label } : { served: false, area: null };
}
