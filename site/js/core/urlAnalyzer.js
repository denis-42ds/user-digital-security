export function extractUrls(text) {
  if (typeof text !== "string") return [];

  const matches = text.match(
    /(?:https?:\/\/|www\.)[^\s<>"']+/gi
  ) || [];

  return [...new Set(
    matches.map(value =>
      value.replace(/[),.!?;:]+$/g, "")
    )
  )];
}

export function analyzeUrl(value, rules) {
  const empty = {
    url: typeof value === "string" ? value : "",
    level: "safe",
    score: 0,
    signals: []
  };

  if (typeof value !== "string" || !value.trim()) {
    return empty;
  }

  const raw = value.trim();

  // Не позволяем URL-конструктору принимать неожиданные схемы.
  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : `https://${raw}`;

  let parsed;

  try {
    parsed = new URL(candidate);
  } catch {
    return empty;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return empty;
  }

  if (!parsed.hostname) return empty;

  const signals = [];

  for (const rule of rules) {
    try {
      if (rule.test(parsed)) {
        signals.push({
          id: rule.id,
          category: rule.category,
          weight: rule.weight,
          critical: rule.critical === true,
          text: rule.text,
          evidence: parsed.hostname
        });
      }
    } catch {
      // Ошибка отдельного правила не должна ломать анализ.
    }
  }

  return {
    ...empty,
    ...scoreUrl(signals, rules),
    signals
  };
}

// Локальный расчёт URL-вердикта.
function scoreUrl(signals, rules) {
  let probability = 1;

  for (const signal of signals) {
    probability *= 1 - signal.weight;
  }

  const score = Math.round((1 - probability) * 100) / 100;

  const suspicious = rules.thresholds?.suspicious ?? 0.35;
  const danger = rules.thresholds?.danger ?? 0.65;

  const level = score >= danger
    ? "danger"
    : score >= suspicious
      ? "suspicious"
      : "safe";

  return { score, level };
}
