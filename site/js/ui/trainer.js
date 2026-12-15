import {
  evaluateAnswer,
  getFinalResult,
  getMaxPoints,
  getScenario
} from "../trainer/engine.js";

import { scenarios } from "../trainer/scenarios.js";

export function initTrainer() {
  const root = document.querySelector("#trainer");
  if (!root) return;

  const progress = root.querySelector("#trainer-progress");
  const score = root.querySelector("#trainer-score");
  const title = root.querySelector("#trainer-title");
  const context = root.querySelector("#trainer-context");
  const message = root.querySelector("#trainer-message");
  const question = root.querySelector("#trainer-question");
  const options = root.querySelector("#trainer-options");

  const feedback = root.querySelector("#trainer-feedback");
  const feedbackText = root.querySelector("#trainer-feedback-text");
  const explanation = root.querySelector("#trainer-explanation");
  const recommendation = root.querySelector("#trainer-recommendation");

  const nextButton = root.querySelector("#trainer-next");
  const restartButton = root.querySelector("#trainer-restart");

  const game = root.querySelector("#trainer-game");
  const result = root.querySelector("#trainer-result");
  const resultTitle = root.querySelector("#trainer-result-title");
  const resultText = root.querySelector("#trainer-result-text");
  const resultScore = root.querySelector("#trainer-result-score");

  let currentIndex = 0;
  let totalPoints = 0;
  let answered = false;

  function renderScenario() {
    const scenario = getScenario(currentIndex);

    if (!scenario) {
      renderFinalResult();
      return;
    }

    answered = false;
    feedback.hidden = true;
    nextButton.hidden = true;
    options.replaceChildren();

    progress.textContent =
      `Сценарий ${currentIndex + 1} из ${scenarios.length}`;

    score.textContent = `Баллы: ${totalPoints}`;

    title.textContent = scenario.title;
    context.textContent = scenario.context;
    message.textContent = scenario.message;
    question.textContent = scenario.question;

    for (const option of scenario.options) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "trainer-option";
      button.textContent = option.text;
      button.dataset.optionId = option.id;

      button.addEventListener("click", () => {
        handleAnswer(scenario, option.id);
      });

      options.append(button);
    }
  }

  function handleAnswer(scenario, optionId) {
    if (answered) return;

    answered = true;

    const answer = evaluateAnswer(scenario, optionId);
    totalPoints += answer.points;

    score.textContent = `Баллы: ${totalPoints}`;

    for (const button of options.querySelectorAll("button")) {
      button.disabled = true;

      if (button.dataset.optionId === optionId) {
        button.classList.add("selected");
      }
    }

    feedbackText.textContent = answer.feedback;
    explanation.textContent = answer.explanation;
    recommendation.textContent = answer.recommendation;

    feedback.hidden = false;
    nextButton.hidden = false;

    nextButton.textContent =
      currentIndex === scenarios.length - 1
        ? "Завершить тренажёр"
        : "Следующий сценарий";

    feedback.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }

  function renderFinalResult() {
    game.hidden = true;
    result.hidden = false;

    const final = getFinalResult(totalPoints, getMaxPoints());

    resultTitle.textContent = final.title;
    resultText.textContent = final.text;
    resultScore.textContent =
      `Ваш результат: ${totalPoints} из ${getMaxPoints()} баллов (${final.percent}%).`;

    restartButton.hidden = false;
  }

  function restart() {
    currentIndex = 0;
    totalPoints = 0;
    answered = false;

    game.hidden = false;
    result.hidden = true;
    restartButton.hidden = true;

    renderScenario();
  }

  nextButton.addEventListener("click", () => {
    if (!answered) return;

    currentIndex += 1;
    renderScenario();
  });

  restartButton.addEventListener("click", restart);

  restartButton.hidden = true;
  renderScenario();
}
