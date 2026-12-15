export function calculateScore(signals) {
  let probability = 1;

  for (const signal of signals) {
    const weight = Math.min(1, Math.max(0, signal.weight));
    probability *= 1 - weight;
  }

  return Math.round(
    Math.min(1, Math.max(0, 1 - probability)) * 100
  ) / 100;
}

export function calculateLevel(score, signals, thresholds) {
  const danger = thresholds.danger ?? 0.65;
  const suspicious = thresholds.suspicious ?? 0.35;

  let level = "safe";

  if (score >= danger) {
    level = "danger";
  } else if (score >= suspicious) {
    level = "suspicious";
  }

  if (
    level === "safe" &&
    signals.some(signal => signal.critical)
  ) {
    level = "suspicious";
  }

  return level;
}

export function sortSignals(signals) {
  return [...signals].sort((a, b) => b.weight - a.weight);
}

export function sortCategories(signals) {
  const totals = new Map();

  for (const signal of signals) {
    totals.set(
      signal.category,
      (totals.get(signal.category) || 0) + signal.weight
    );
  }

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([category]) => category);
}

export function createAdvice(level, categories, advice) {
  if (level === "safe") {
    return advice.safe?.default || "Явных признаков риска не найдено.";
  }

  const mainCategory = categories[0];

  return advice[level]?.[mainCategory]
    || advice[level]?.default
    || "Проверьте сообщение через независимый источник.";
}

export function scoreVerdict(signals, rules) {
  const uniqueSignals = [
    ...new Map(signals.map(signal => [signal.id, signal])).values()
  ];

  const score = calculateScore(uniqueSignals);

  const level = calculateLevel(
    score,
    uniqueSignals,
    rules.thresholds
  );

  const sortedSignals = sortSignals(uniqueSignals);
  const categories = sortCategories(sortedSignals);

  return {
    level,
    score,
    categories,
    signals: sortedSignals,
    advice: createAdvice(level, categories, rules.advice)
  };
}
