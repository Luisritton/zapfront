<p align="center">
  <img src="public/logo.svg" alt="ZapFront" width="320">
</p>

<p align="center">
  <b>Recepcionista de IA para empresas de serviços residenciais.</b><br>
  Atende em inglês, espanhol e português, passa o orçamento exato e agenda, com o dono sempre no controle.
</p>

<p align="center">
  <a href="https://zapfront.vercel.app"><b>🔗 Demo ao vivo</b></a> ·
  <a href="README.md">English</a> ·
  <b>Português</b>
</p>

![Cliente agenda uma limpeza em inglês enquanto a dona recebe o pedido de aprovação em português](docs/screenshots/booking-approval.png)

> À esquerda, a cliente conversa em inglês. À direita, a dona recebe o pedido em português e aprova com um toque.

## O problema

Pequenas empresas de limpeza nos EUA perdem clientes novos porque ninguém consegue atender o telefone no meio de um serviço. Quem pede orçamento às 22h fecha com quem responder primeiro.

Trabalhei como assistente virtual de empresas americanas de serviços residenciais fazendo exatamente isso: atender clientes, passar orçamentos e agendar. O ZapFront é a minha forma de automatizar esse trabalho.

## Funcionalidades

- 🌎 **Atendimento multilíngue:** responde no idioma do cliente (EN / ES / PT).
- 💵 **Orçamento exato:** o preço vem da tabela da empresa e é calculado em código, nunca pela IA.
- 📅 **Agendamento com aprovação:** a IA segura o horário e o dono aprova ou recusa. Também há um modo totalmente automático.
- 🔔 **Avisos para o dono** no idioma que ele preferir.
- 🙋 **Repasse para humano:** orçamentos especiais, descontos e reclamações vão para o dono.
- 📞 **Resposta a ligação perdida:** simulada na demo.
- 📝 **Ficha de cadastro** (PT / EN) que transforma as respostas na configuração da empresa.

| Agendamento confirmado, cliente em espanhol | Ficha de cadastro |
|---|---|
| ![Agendamento confirmado em espanhol](docs/screenshots/booking-confirmed-es.png) | ![Ficha de cadastro](docs/screenshots/intake-form.png) |

## Como funciona

```mermaid
flowchart LR
  C[Mensagem do cliente] --> API["/api/chat"]
  API --> AI[Agente de IA<br/>function calling]
  AI --> T1[check_service_area]
  AI --> T2[get_quote]
  AI --> T3[list_available_slots]
  AI --> T4[book_cleaning]
  AI --> T5[handoff_to_owner]
  T4 --> O[Dono aprova ou recusa]
  T5 --> O
  O --> R[Resposta no idioma do cliente]
```

**A principal decisão de projeto:** a IA cuida da conversa, e o código cuida de tudo que precisa estar certo. O modelo não consegue definir preço, abrir horário nem agendar sem passar pelas validações do código.

| Arquivo | Função |
|---|---|
| [`agent.ts`](src/lib/agent.ts) | Prompt, ciclo de chamadas de ferramentas, novas tentativas e modelo reserva |
| [`pricing.ts`](src/lib/pricing.ts) | Orçamentos determinísticos e área de atendimento |
| [`scheduling.ts`](src/lib/scheduling.ts) | Horários livres, conforme expediente e antecedência mínima |
| [`business.ts`](src/lib/business.ts) | Uma configuração por cliente: preços, horários, políticas e regras |
| [`messages.ts`](src/lib/messages.ts) | Textos fixos de confirmação em 3 idiomas |
| [`intake.ts`](src/lib/intake.ts) | Valida a ficha e a converte em configuração |

## Segurança e privacidade

- As chaves de API ficam só em variáveis de ambiente e são usadas apenas no servidor.
- A exportação das fichas exige uma chave de administrador, comparada em tempo constante.
- Os endpoints públicos têm limite de requisições por IP.
- Dados de clientes nunca entram neste repositório. Tudo na demo e nos prints é fictício.

## Tecnologias

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Gemini API (function calling) · Upstash Redis · Vercel

## Rodar localmente

```bash
git clone https://github.com/Luisritton/zapfront.git
cd zapfront
npm install
cp .env.example .env.local   # adicione a sua GEMINI_API_KEY
npm run dev
```

Abra http://localhost:3000. O chat só precisa da chave do Gemini; o Redis é opcional e serve apenas para guardar as fichas.

## Próximos passos

Esta é uma demo funcional. O que vem a seguir:

- [ ] Integração com o Google Agenda
- [ ] SMS (Twilio) e WhatsApp Cloud API
- [ ] Pedido de avaliação no Google depois de cada serviço
- [ ] Recepcionista por voz
- [ ] Painel para várias empresas

---

Feito por [Luis Ritton](https://github.com/Luisritton).
