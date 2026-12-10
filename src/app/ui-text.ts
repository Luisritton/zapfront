// Textos da página da demo em inglês e português. As mensagens do chat não passam por aqui:
// a IA responde no idioma do cliente e os avisos da dona seguem o idioma dela (business.ts).

export type UiLanguage = "en" | "pt";

const en = {
  liveDemo: "LIVE DEMO",
  heroTitle: "Never lose a customer because you were in the middle of a cleaning.",
  heroBefore:
    "ZapFront is an AI front desk for US home-service businesses. It answers in seconds in English, Spanish and Portuguese, gives quotes and books jobs. Try it as if you were a customer of ",
  heroAfter: " (a fictional company in Orlando).",
  footer: "ZapFront · Demo with a fictional company and fictional data.",
  sourceCode: "Source code",
  customerPhone: "📱 Customer's phone",
  typing: "typing…",
  repliesFast: "replies in seconds",
  emptyChat: "Write as if you were a customer, in any language.",
  emptyChatMissed: "Or simulate a missed call 👇",
  send: "Send",
  simulateMissedCall: "📞 Simulate a missed call",
  restart: "↺ Restart",
  ownerPhone: "🔔 Owner's phone (Carla speaks Portuguese, so her alerts are in Portuguese)",
  emptyOwner: "When the AI books a cleaning or needs the owner, the alert shows up here.",
  approve: "✅ Approve",
  reject: "❌ Decline",
  whatYouSee: "What you're looking at",
  features: [
    "⚡ Answers in seconds, 24 hours a day",
    "🌎 Speaks English, Spanish and Portuguese, following the customer",
    "💵 Quotes from the company's price table, calculated in code",
    "📅 Holds the time slot until the owner approves it (or books automatically)",
    "🙋 Sends discounts, complaints and large homes to the owner",
  ],
  calendarTitle: "📅 This week",
  pending: "pending",
  confirmed: "confirmed",
  closed: "closed",
  free: "open",
  calendarNote: "This calendar lives only in the demo. Google Calendar sync is on the roadmap.",
  connectionError: "Connection error. Please try again.",
};

const pt: typeof en = {
  liveDemo: "DEMO ao vivo",
  heroTitle: "Nunca mais perca um cliente porque estava no meio de uma limpeza.",
  heroBefore:
    "A ZapFront é a recepcionista de IA da sua empresa nos EUA: responde em segundos, em inglês, espanhol e português, passa orçamento e agenda. Teste como se fosse um cliente da ",
  heroAfter: " (empresa fictícia de Orlando).",
  footer: "ZapFront · Demo com empresa e dados fictícios.",
  sourceCode: "Código-fonte",
  customerPhone: "📱 Celular do cliente",
  typing: "digitando…",
  repliesFast: "responde em segundos",
  emptyChat: "Escreva como se fosse um cliente, em qualquer idioma.",
  emptyChatMissed: "Ou simule uma ligação perdida 👇",
  send: "Enviar",
  simulateMissedCall: "📞 Simular ligação perdida",
  restart: "↺ Reiniciar",
  ownerPhone: "🔔 Celular da dona (Carla), com avisos em português",
  emptyOwner: "Quando a IA agendar uma limpeza ou precisar de você, o aviso aparece aqui.",
  approve: "✅ Aprovar",
  reject: "❌ Recusar",
  whatYouSee: "O que você está vendo",
  features: [
    "⚡ Responde em segundos, 24h por dia",
    "🌎 Fala inglês, espanhol e português, conforme o cliente",
    "💵 Passa orçamento pela tabela de preços da empresa, calculado em código",
    "📅 Segura o horário até a dona aprovar (ou agenda no automático)",
    "🙋 Passa para a dona descontos, reclamações e casas grandes",
  ],
  calendarTitle: "📅 Agenda da semana",
  pending: "pendente",
  confirmed: "confirmado",
  closed: "fechado",
  free: "livre",
  calendarNote: "Esta agenda existe só na demo. A integração com o Google Agenda está nos próximos passos.",
  connectionError: "Erro de conexão. Tente de novo.",
};

export const UI_TEXT: Record<UiLanguage, typeof en> = { en, pt };
