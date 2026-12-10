import { describe, expect, it } from "vitest";
import { demoBusiness as biz } from "@/lib/business";
import { listAvailableSlots } from "@/lib/scheduling";

// Thursday, December 10, 2026, 10:00 in Orlando (UTC-5).
const now = new Date("2026-12-10T15:00:00Z");
const keys = (opts: Parameters<typeof listAvailableSlots>[1] = {}) =>
  listAvailableSlots(biz, { now, ...opts }).map((s) => `${s.date} ${s.time}`);

describe("listAvailableSlots", () => {
  it("respects the 24-hour notice", () => {
    // Friday 8:30 is less than 24 hours away; Friday 13:00 is not.
    expect(keys()).not.toContain("2026-12-11 08:30");
    expect(keys()[0]).toBe("2026-12-11 13:00");
  });

  it("skips Sundays", () => {
    expect(keys({ days: 14 }).some((k) => k.startsWith("2026-12-13"))).toBe(false);
  });

  it("hides slots that are already taken", () => {
    expect(keys({ taken: [{ date: "2026-12-14", time: "13:00" }] })).not.toContain("2026-12-14 13:00");
  });

  it("never offers a past date, even if the model asks for one", () => {
    expect(keys({ fromDate: "2026-12-01", days: 5 })).toEqual([]);
  });
});
