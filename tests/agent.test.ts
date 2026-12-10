import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runAgent, type AgentContext, type TakenSlot } from "@/lib/agent";
import { demoBusiness } from "@/lib/business";

// Simulates the model: each item is one reply from Gemini. The tools run for real.
type Call = { name: string; args: Record<string, unknown> };
function modelReplies(...replies: (Call | string)[]) {
  const queue = [...replies];
  const fetchMock = vi.fn(async () => {
    const reply = queue.shift() ?? "Done.";
    const part = typeof reply === "string" ? { text: reply } : { functionCall: reply };
    return Response.json({ candidates: [{ content: { parts: [part] } }] });
  });
  vi.stubGlobal("fetch", fetchMock);
}

const context = (taken: TakenSlot[] = []): AgentContext => ({
  biz: demoBusiness,
  history: [{ role: "user", text: "Hi" }],
  channel: "web",
  taken,
});

const booking = (changes: Record<string, unknown> = {}): Call => ({
  name: "book_cleaning",
  args: {
    customer_name: "Jane Doe",
    address: "1 Example St",
    zip: "32801",
    date: "2026-12-14",
    time: "08:30",
    cleaning_type: "deep",
    bedrooms: 3,
    bathrooms: 2,
    customer_language: "en",
    ...changes,
  },
});

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-10T15:00:00Z"), toFake: ["Date"] });
  vi.stubEnv("GEMINI_API_KEY", "test-key");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("runAgent", () => {
  it("holds the slot for the owner and calculates the price in code", async () => {
    modelReplies(booking({ total: 50 })); // the model tries to send its own price
    const { events } = await runAgent(context());
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ type: "booking", booking: { status: "pending", total: 290 } });
  });

  it("refuses a slot that someone else already has", async () => {
    modelReplies(booking());
    const { events } = await runAgent(context([{ date: "2026-12-14", time: "08:30" }]));
    expect(events).toEqual([]);
  });

  it("refuses a time that does not exist in the schedule", async () => {
    modelReplies(booking({ time: "22:00" }));
    const { events } = await runAgent(context());
    expect(events).toEqual([]);
  });

  it("refuses a ZIP code outside the service area", async () => {
    modelReplies(booking({ zip: "10001" }));
    const { events } = await runAgent(context());
    expect(events).toEqual([]);
  });

  it("creates one booking when the model repeats the call", async () => {
    modelReplies(booking(), booking());
    const { events } = await runAgent(context());
    expect(events).toHaveLength(1);
  });

  it("stops instead of looping forever when the model only calls tools", async () => {
    const call = { name: "check_service_area", args: { zip: "32801" } };
    modelReplies(...Array.from({ length: 20 }, () => call));
    const { reply } = await runAgent(context());
    expect(reply).toContain("owner");
    expect(fetch).toHaveBeenCalledTimes(8);
  });
});
