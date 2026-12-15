import test from "node:test";
import assert from "node:assert/strict";

import { scenarios } from "../site/js/trainer/scenarios.js";

import {
  evaluateAnswer,
  getFinalResult,
  getMaxPoints,
  getScenario
} from "../site/js/trainer/engine.js";

test("тренажёр содержит шесть сценариев", () => {
  assert.equal(scenarios.length, 6);
});

test("у каждого сценария есть три варианта ответа", () => {
  for (const scenario of scenarios) {
    assert.equal(scenario.options.length, 3);
    assert.ok(scenario.title);
    assert.ok(scenario.question);
    assert.ok(scenario.explanation);
    assert.ok(scenario.recommendation);
    assert.ok(scenario.signalIds.length > 0);
  }
});

test("у каждого сценария есть безопасный вариант с максимальным баллом", () => {
  for (const scenario of scenarios) {
    const maxPoints = Math.max(
      ...scenario.options.map((option) => option.points)
    );

    assert.equal(maxPoints, 2);
    assert.ok(
      scenario.options.some((option) => option.points === maxPoints)
    );
  }
});

test("движок начисляет баллы за выбранный вариант", () => {
  const scenario = getScenario(0);
  const answer = evaluateAnswer(scenario, "ignore");

  assert.equal(answer.points, 2);
  assert.ok(answer.feedback);
  assert.ok(answer.explanation);
  assert.ok(answer.recommendation);
});

test("движок отклоняет неизвестный вариант ответа", () => {
  const scenario = getScenario(0);

  assert.throws(
    () => evaluateAnswer(scenario, "unknown-option"),
    /Вариант ответа не найден/
  );
});

test("движок возвращает null за пределами списка сценариев", () => {
  assert.equal(getScenario(-1), null);
  assert.equal(getScenario(scenarios.length), null);
});

test("максимум за тренажёр равен 12 баллам", () => {
  assert.equal(getMaxPoints(), 12);
});

test("итоговая оценка рассчитывается корректно", () => {
  // 12 из 12 — 100%, отличный результат.
  assert.equal(getFinalResult(12, 12).percent, 100);
  assert.equal(getFinalResult(12, 12).title, "Отличный результат");

  // 11 из 12 — 91,7%, отличный результат.
  assert.equal(getFinalResult(11, 12).title, "Отличный результат");

  // 10 из 12 — 83,3%, хороший результат.
  assert.equal(getFinalResult(10, 12).title, "Хороший результат");

  // 8 из 12 — 66,7%, хороший результат.
  assert.equal(getFinalResult(8, 12).title, "Хороший результат");

  // 4 из 12 — 33,3%, есть что повторить.
  assert.equal(getFinalResult(4, 12).title, "Есть что повторить");
});
