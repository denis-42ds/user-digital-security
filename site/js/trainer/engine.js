import { scenarios } from "./scenarios.js";

// Возвращает сценарий по индексу или null, если сценарии закончились.
export function getScenario(index) {
  return scenarios[index] || null;
}

// Проверяет ответ и возвращает результат без обращения к DOM.
export function evaluateAnswer(scenario, optionId) {
  if (!scenario || !Array.isArray(scenario.options)) {
    throw new TypeError("Некорректный сценарий");
  }

  const option = scenario.options.find((item) => item.id === optionId);

  if (!option) {
    throw new Error("Вариант ответа не найден");
  }

  return {
    optionId: option.id,
    points: option.points,
    maxPoints: Math.max(...scenario.options.map((item) => item.points)),
    feedback: option.feedback,
    explanation: scenario.explanation,
    recommendation: scenario.recommendation
  };
}

// Формирует итоговую оценку прохождения.
export function getFinalResult(points, maxPoints) {
  const safePoints = Number.isFinite(points)
    ? Math.max(0, points)
    : 0;

  const safeMaxPoints = Number.isFinite(maxPoints)
    ? Math.max(0, maxPoints)
    : 0;

  const percent = safeMaxPoints > 0
    ? Math.round((safePoints / safeMaxPoints) * 100)
    : 0;

  if (percent >= 85) {
    return {
      percent,
      title: "Отличный результат",
      text: "Вы хорошо распознаёте признаки цифровых угроз и выбираете безопасные действия."
    };
  }

  if (percent >= 60) {
    return {
      percent,
      title: "Хороший результат",
      text: "Основные принципы вам знакомы. Обратите внимание на разборы сценариев, где ответ был не самым безопасным."
    };
  }

  return {
    percent,
    title: "Есть что повторить",
    text: "Некоторые ситуации требуют дополнительной проверки. Изучите рекомендации и попробуйте пройти тренажёр ещё раз."
  };
}

// Максимально возможный результат за все сценарии.
export function getMaxPoints() {
  return scenarios.reduce((total, scenario) => {
    const scenarioMax = Math.max(
      ...scenario.options.map((option) => option.points)
    );

    return total + scenarioMax;
  }, 0);
}
