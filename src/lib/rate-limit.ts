// Limite simples por IP para a demo pública não gastar toda a cota grátis do Gemini.
// Fica na memória da função: não é perfeito em serverless, mas segura curiosos e robôs.

const hits = new Map<string, number[]>();

export function rateLimit(key: string, max = 40, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}
