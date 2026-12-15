import { analyze } from "./core/analyze.js";
import { initModerator } from "./ui/moderator.js";
import { initTrainer } from "./ui/trainer.js";

const form = document.querySelector("#check-form");
const messageInput = document.querySelector("#message");
const checkButton = document.querySelector("#check-button");
const charCount = document.querySelector("#char-count");
const formError = document.querySelector("#form-error");

const result = document.querySelector("#result");
const resultLevel = document.querySelector("#result-level");
const resultScore = document.querySelector("#result-score");
const signalsList = document.querySelector("#signals-list");
const noSignals = document.querySelector("#no-signals");
const resultAdvice = document.querySelector("#result-advice");
const resultTruncated = document.querySelector("#result-truncated");

const LEVEL_LABELS = {
  safe: "Явных признаков риска не найдено",
  suspicious: "Обнаружены подозрительные признаки",
  danger: "Обнаружены признаки высокой опасности"
};

const LEVEL_CLASSES = {
  safe: "level-safe",
  suspicious: "level-suspicious",
  danger: "level-danger"
};

messageInput.addEventListener("input", () => {
  charCount.textContent = `${messageInput.value.length} / 20000`;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = messageInput.value.trim();

  formError.hidden = true;
  result.hidden = true;

  if (!value) {
    showError("Введите текст или ссылку для проверки.");
    return;
  }

  checkButton.disabled = true;
  checkButton.textContent = "Проверяем...";

  try {
    const verdict = analyze({
      type: "text",
      value
    });

    renderVerdict(verdict);
  } catch (error) {
    console.error("Ошибка анализа:", error);
    showError("Не удалось выполнить проверку. Попробуйте ещё раз.");
  } finally {
    checkButton.disabled = false;
    checkButton.textContent = "Проверить";
  }
});

function renderVerdict(verdict) {
  resultLevel.textContent =
    LEVEL_LABELS[verdict.level] || "Результат анализа";

  resultLevel.className =
    LEVEL_CLASSES[verdict.level] || "";

  resultScore.textContent =
    `${Math.round(verdict.score * 100)}%`;

  resultAdvice.textContent = verdict.advice;

  signalsList.replaceChildren();

  const signals = Array.isArray(verdict.signals)
    ? verdict.signals
    : [];

  noSignals.hidden = signals.length > 0;

  for (const signal of signals) {
    const item = document.createElement("li");

    const title = document.createElement("strong");
    title.textContent = signal.text || "Обнаружен признак риска";

    const details = document.createElement("p");
    details.textContent = signal.evidence
      ? `Фрагмент: ${signal.evidence}`
      : `Категория: ${signal.category || "не указана"}`;

    item.append(title, details);
    signalsList.append(item);
  }

  resultTruncated.hidden = !verdict.meta?.truncated;
  result.hidden = false;

  result.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

// Подключаем модуль B «Модератор».
initModerator();

// Подключаем модуль C «Тренажёр».
initTrainer();
