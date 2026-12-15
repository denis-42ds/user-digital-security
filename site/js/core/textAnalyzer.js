import { normalizeText } from "./normalize.js";

export function analyzeText(text, rules) {
  const normalized = normalizeText(text);
  const signals = [];

  if (!normalized) return signals;

  for (const rule of rules) {
    let evidence = null;

    for (const pattern of rule.patterns) {
      // Паттерны правил могут повторно использоваться.
      pattern.lastIndex = 0;

      const match = pattern.exec(normalized);

      if (match) {
        evidence = match[0];
        break;
      }
    }

    if (evidence) {
      signals.push({
        id: rule.id,
        category: rule.category,
        weight: rule.weight,
        critical: rule.critical === true,
        text: rule.text,
        evidence
      });
    }
  }

  return signals;
}
