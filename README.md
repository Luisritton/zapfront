# ZapFront ⚡

**AI front desk for home-service businesses.** It answers every customer in seconds, in English, Spanish and Portuguese, gives exact quotes, books cleanings, and keeps the owner in control.

🔗 **Live demo:** [zapfront.vercel.app](https://zapfront.vercel.app). Pretend to be a customer of a fictional cleaning company in Orlando, FL.

![ZapFront](public/logo.svg)

## The problem
Small cleaning companies in the US lose new customers because nobody can answer the phone while they are cleaning a house. The customer who asked for a quote at 10 pm books with whoever replies first.

## What it does
- 📞 **Missed-call text-back:** a missed call gets an instant text.
- 🌎 **Multilingual agent:** replies in the customer's language (EN / ES / PT).
- 💵 **Exact quotes:** prices are calculated in code from the company's price table, never invented by the AI.
- 📅 **Booking with owner approval:** the AI holds the slot, and the owner taps *Approve* or *Decline*. The customer gets the confirmation in their own language. There is also a full auto mode.
- 🙋 **Human handoff:** custom quotes, discounts, complaints and out-of-area requests go to the owner.
- 🔔 **Owner notifications** in the owner's language.

## How it works
```
Customer message ──► /api/chat ──► LLM agent (function calling)
                                     ├─ check_service_area(zip)
                                     ├─ get_quote(type, beds, baths, extras, frequency)   ← deterministic pricing
                                     ├─ list_available_slots()                            ← business hours + notice rules
                                     ├─ book_cleaning(...)  → pending / confirmed booking
                                     └─ handoff_to_owner(reason, summary)
```
- **Business config** ([`src/lib/business.ts`](src/lib/business.ts)): one object per client. It holds the price table, service area, hours, policies, FAQ, "never do" rules, owner language and booking mode.
- **Agent** ([`src/lib/agent.ts`](src/lib/agent.ts)): system prompt plus a tool-calling loop. It retries with model fallback when the LLM provider is overloaded.
- **Pricing and scheduling** ([`pricing.ts`](src/lib/pricing.ts), [`scheduling.ts`](src/lib/scheduling.ts)): pure functions that are easy to test.
- **Customer-facing confirmations** ([`messages.ts`](src/lib/messages.ts)): fixed templates in 3 languages, so they arrive instantly and are always correct.

## Stack
Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Gemini API (function calling) · Vercel

## Run locally
```bash
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY (free at aistudio.google.com)
npm run dev
```
Open http://localhost:3000.

## Roadmap
- [ ] Google Calendar sync (real availability + events)
- [ ] SMS (Twilio, A2P 10DLC) and WhatsApp Cloud API channels
- [ ] Google review requests after each job
- [ ] Voice receptionist
- [ ] Multi-tenant dashboard (self-serve SaaS)

---
Built by [Luis Ritton](https://github.com/Luisritton). The demo company and data are fictional.
