<p align="center">
  <img src="public/logo.svg" alt="ZapFront" width="320">
</p>

<p align="center">
  <b>AI front desk for home-service businesses.</b><br>
  Answers customers in English, Spanish and Portuguese, gives exact quotes and books jobs, while the owner stays in control.
</p>

<p align="center">
  <a href="https://zapfront.vercel.app"><b>🔗 Live demo</b></a> ·
  <b>English</b> ·
  <a href="README.pt-BR.md">Português</a>
</p>

![A customer books a deep cleaning in English while the owner gets an approval request in Portuguese](docs/screenshots/booking-approval.png)

> On the left, the customer chats in English. On the right, the owner gets the request in Portuguese and approves it with one tap.

## The problem

Small cleaning companies in the US lose new customers because nobody can answer the phone in the middle of a job. Someone who asks for a quote at 10 pm books with whoever replies first.

I worked as a virtual assistant for US home-service companies, doing exactly this job: answering customers, quoting and scheduling. ZapFront is my take on automating it.

## Features

- 🌎 **Multilingual agent:** replies in the customer's language (EN / ES / PT).
- 💵 **Exact quotes:** prices come from the company's price table and are calculated in code, never by the AI.
- 📅 **Booking with owner approval:** the AI holds the slot and the owner approves or declines. A fully automatic mode is also supported.
- 🔔 **Owner notifications** in the owner's own language.
- 🙋 **Human handoff:** custom quotes, discounts and complaints go to the owner.
- 📞 **Missed-call text-back:** simulated in the demo.
- 📝 **Client intake form** (PT / EN) that turns the answers into a ready-to-use business config.

| Confirmed booking, customer in Spanish | Client intake form |
|---|---|
| ![Confirmed booking in Spanish](docs/screenshots/booking-confirmed-es.png) | ![Intake form](docs/screenshots/intake-form.png) |

## How it works

```mermaid
flowchart LR
  C[Customer message] --> API["/api/chat"]
  API --> AI[LLM agent<br/>function calling]
  AI --> T1[check_service_area]
  AI --> T2[get_quote]
  AI --> T3[list_available_slots]
  AI --> T4[book_cleaning]
  AI --> T5[handoff_to_owner]
  T4 --> O[Owner approves or declines]
  T5 --> O
  O --> R[Reply in the customer's language]
```

**The main design decision:** the LLM handles the conversation, and plain code handles everything that must be right. The model can't set a price, open a time slot or book a job without passing the checks in code.

| File | Role |
|---|---|
| [`agent.ts`](src/lib/agent.ts) | System prompt, tool-calling loop, retries and model fallback |
| [`pricing.ts`](src/lib/pricing.ts) | Deterministic quotes and service-area checks |
| [`scheduling.ts`](src/lib/scheduling.ts) | Open slots, based on business hours and minimum notice |
| [`business.ts`](src/lib/business.ts) | One config object per client: prices, hours, policies, rules |
| [`messages.ts`](src/lib/messages.ts) | Fixed confirmation templates in 3 languages |
| [`intake.ts`](src/lib/intake.ts) | Validates the intake form and converts it into a config |

## Security and privacy

- API keys live only in environment variables and are used only on the server.
- The export endpoint requires an admin key, compared in constant time.
- Public endpoints are rate limited per IP.
- Client data never enters this repository. Everything in the demo and the screenshots is fictional.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Gemini API (function calling) · Upstash Redis · Vercel

## Run locally

```bash
git clone https://github.com/Luisritton/zapfront.git
cd zapfront
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY
npm run dev
```

Open http://localhost:3000. The chat only needs the Gemini key; Redis is optional and only stores intake forms.

## Roadmap

This is a working demo. Next steps:

- [ ] Google Calendar sync
- [ ] SMS (Twilio) and WhatsApp Cloud API
- [ ] Google review requests after each job
- [ ] Voice receptionist
- [ ] Multi-tenant dashboard

---

Built by [Luis Ritton](https://github.com/Luisritton).
