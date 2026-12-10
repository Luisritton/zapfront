import { describe, expect, it } from "vitest";
import { demoBusiness as biz } from "@/lib/business";
import { calculateQuote, checkServiceArea } from "@/lib/pricing";

const total = (input: Parameters<typeof calculateQuote>[1]) => {
  const q = calculateQuote(biz, input);
  if (!q.ok) throw new Error(q.reason);
  return q.total;
};

describe("calculateQuote", () => {
  it("adds bedrooms, bathrooms and extras to the base price", () => {
    // 180 + 2 extra bedrooms (80) + 1 extra bathroom (30) + oven (35)
    expect(total({ cleaningType: "deep", bedrooms: 3, bathrooms: 2, extras: ["oven"] })).toBe(325);
  });

  it("gives the recurring discount to standard cleanings only", () => {
    // 120 + 50 + 20 = 190, minus 10%
    expect(total({ cleaningType: "standard", bedrooms: 3, bathrooms: 2, frequency: "biweekly" })).toBe(171);
    expect(total({ cleaningType: "deep", bedrooms: 3, bathrooms: 2, frequency: "biweekly" })).toBe(290);
  });

  it("never goes below the minimum charge", () => {
    expect(total({ cleaningType: "airbnb", bedrooms: 1, bathrooms: 1 })).toBe(120);
  });

  it("charges a repeated extra once", () => {
    expect(total({ cleaningType: "deep", bedrooms: 1, bathrooms: 1, extras: ["oven", "oven"] })).toBe(215);
  });

  it("charges a half bathroom as a full one", () => {
    expect(total({ cleaningType: "deep", bedrooms: 1, bathrooms: 1.5 })).toBe(210);
  });

  it("sends homes above the limit to the owner", () => {
    expect(calculateQuote(biz, { cleaningType: "standard", bedrooms: 6, bathrooms: 3 }).ok).toBe(false);
  });

  it("makes the lines add up to the total", () => {
    const q = calculateQuote(biz, { cleaningType: "standard", bedrooms: 4, bathrooms: 3, frequency: "weekly", extras: ["fridge"] });
    if (!q.ok) throw new Error(q.reason);
    expect(q.lines.reduce((sum, l) => sum + l.amount, 0)).toBe(q.total);
  });
});

describe("checkServiceArea", () => {
  it("accepts ZIP codes inside the area, including ZIP+4", () => {
    expect(checkServiceArea(biz, "32801").served).toBe(true);
    expect(checkServiceArea(biz, " 34741-1234").served).toBe(true);
  });

  it("rejects ZIP codes outside the area", () => {
    expect(checkServiceArea(biz, "10001").served).toBe(false);
  });
});
